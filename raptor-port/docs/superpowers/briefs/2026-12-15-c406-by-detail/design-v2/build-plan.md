# "N new" as A by detail — the build plan, revised (for Astra; his D4073, D4074, D4076, D4077, D4079, D4070)

**Revised 16 Dec 26 for his D4079** (a fresh Fable helper, for chat 418): his answer to P2 was "B" — a change to an
input counts on the day the input is on **now**; it follows the input through later moves. Hex adds a remark to
Ranger's Tuesday meeting, Saber moves it to Thursday herself: Thursday "1 new", Tuesday nothing. It replaces the "day
it was made for" part of D4049; D4049's signature part stands. Lines only, as everything here (D4073). Changed for it:
the rulings list, "Not built until he answers", step 2.1 (items 2 and 3, **new item 8**), **new H-16**, T-D1 and T-D1b
(both rewritten — they held D4049's placement), **new T-D7 to T-D15**, step 3c (the NEW mark, the list's widening,
`histbubble.ts`), step 3d, step 4 and the two closing lists. Design §3.1 "Where an input is now" and §6.3 are the
rule; §13 holds the readings it brings (R12–R24) and two questions (J1, J2). Red first: T-D1, T-D1b and T-D7 to T-D15
are written before step 3b and run on today's code; the "today" column says what each should read there.

**Revised 15 Dec 26 for his D4077** (a fresh Fable helper, for chat 418): his answer to K1 was "B" — the publish and
the signatures it used are never marked NEW and never sit in "New to you"; "All changes" lists them. Changed for it:
the rulings list, "Not built until he answers", step 2.1 (item 2's publish bullet, item 5, **new item 7**), H-5, H-14,
**new H-15**, T-U5, T-P1, T-P5, T-P7, T-P9, T-P10, T-P11, **new T-P12 (the window), T-P13 (your own publish) and T-P14
(the bookmark)**, T-K2, step 3c, step 3d, step 4 and the two closing lists. Design §3.7 "Spent lines" and §6.2 are the
rule; §13 holds the readings it brings (R7–R11). Red first, as everywhere: T-P1, T-P12 and T-P13 are written before
step 3b and fail on today's code, which marks those lines NEW.

**Revised 15 Dec 26 for his D4076** (a fresh Fable helper, for chat 414): a publish and the signatures it used count
nothing, your own publish included; other unseen changes still count; an Unpublish before you look reads "1 new".
Changed for it: the rulings list, "Not built until he answers", step 2.1 (items 1 and 2), H-5 and the new H-14, T-U5,
the T-P rows (T-P1, T-P2, T-P5 rewritten; T-P1b gone; **T-P6 to T-P11 new**), T-K2, step 3d, step 4 and the two closing
lists. Design §3.7 is the rule; §13 holds the readings it brings.

Read `design.md` beside this first; section numbers below (§) are its. Branch `claude/draft-count-handover-360`, pull
request 965. Run everything from `raptor-port/`. House rules: `raptor-port/CLAUDE.md`, `.claude/rules/raptor-executor.md`
— red first, never weaken an assertion, `src/engine/` diffs are the behaviour change and nothing else, comments say why.
The checks after the build (gates, walk, reads) are the host's.

**Rulings to name in tests and comments:** D4073 (the count), D4074 (your own change settles nothing), D4049 (a signature until seen or used by a publish; **its "day it was made for" part is replaced by D4079 — name
D4049 for a day only on a line that is not an input's, and then as the agent's reading**), **D4079 (a change to an
input counts on the day the input is on now — it follows the input through later moves, read from the history's
lines)**, **D4076 (a publish and the signatures it used count nothing,
your own publish included; an Unpublish counts once)**, **D4077 (the publish and the signatures it used are never NEW
and never in "New to you"; "All changes" lists them)**, D4047 (the button), D3954, D3956, D3466, D3462, D109, D113,
D736, D3958, D172, D338, D148. **Never D3955 and never D3957** — both are replaced (by D4074 and by D4076); every test
and comment that names either is rewritten in step 3.

**Readings the build must not settle silently** (design §10): if a step forces a choice among them, stop and report
BLOCKED with the case.

**Not built until he answers** (design §6.2, §8.4, §13): the "New to you" tab's number (Q1), and a line for a Logic-page change that empties a day's sign-off boxes (Q7 — until then a named limit). No switch, no second path. Each has a test written as a "to do" (`it.todo`) naming its question. **Q2 and Q6 are answered (D4076) and are built** — design §3.7. **K1 is answered too (D4077, "B") and is built** — design §3.7 "Spent lines", §6.2. The two questions still open from D4076 (design §13, K2 and K3) are not built ahead: the build does each one's "A", and each has an `it.todo` naming it. D4077's own readings (R7–R11) are named in the tests that hold them. **D4079 is built** — design §3.1, §6.3. Its two questions (design §13, J1 and J2) are not built ahead: the build does each one's "A", and each has an `it.todo` naming it. Its readings (R12–R24) are named in the tests that hold them.

## The order, and the rule for every step

0 `main` in → 1 the lines for changes that write none, with the checker that finds them → 2 the new count, standing
beside the old one, not wired → 3 the switch: marks, readers, the old count deleted, the old tests rewritten → 4
documents.

**Every step ends with the branch building and its tests green** (Astra 9, Fable 1, Opus 5). Red-first still holds,
inside a step: write the step's tests, run them, copy what fails and with what number into the commit message, then
write the code, then commit — one commit a step, or several, each green. Nothing is removed in a step while code that
still reads it is alive: the saved sign-off boxes and the old count go together in step 3, and the input-day helpers
(`elogInputDays`, `inputDetail`, `elogRowsForDates`) are **not removed at all** (design §4).

While iterating run only the touched test files; then `npm run build` (the type check — `tsc --noEmit` is hollow here)
and `npm run lint:changed`. The full gates are GitHub's run on the pull request. Push only when the pull request's
checks are not running.

---

## Step 0 — bring `main` in (first, before any code)

`main` is 14 commits ahead **(checked 15 Dec 26)** and pull request 965 conflicts with it. Merge `origin/main` into the
branch, settle the conflicts (expect the rulings files, `HANDOFF.md`, `OUTSTANDING.md`; the app files only if `main`
touched `changesmodel.ts`, `editlog.ts`, `board.ts`), renumber nothing of `main`'s. Push, and confirm the pull request
shows real checks, not only Vercel ticks (a conflicting pull request runs none). Record the 7 browser tests already red
on this branch (the handoff block lists them) so they are not mistaken for this build's.

## Step 1 — every change to a day writes a line on that day (gap 5; design §5)

The old count is still in charge through this step. A new line is read by it harmlessly: a keyed line with `from` /
`to` is an ordinary place; a keyless `order:` line has no values and counts nothing there **(checked:**
`changesmodel.ts` ~718–746**)**.

### 1a. The checker (tests only) — red first

New file `src/test/elog-audit.ts`. Two halves, kept apart (the blind read of the revision, findings 2 and 3):

**Collect, in the commit callback — and nothing else there.** `auditCommits()` subscribes to the command layer's commit
(`onCommit`, as `state/changelines.ts registerChangeLines` does). For every commit a person made (`env.origin ===
'user'`) it only stores `{ type: env.type, seq: env.seq, days }`. It does not flush and does not check: several lines
are written just after their command and kept by a later `elog.line` command in the same turn (a day template, a plan
switch, the OIL switches, a cancel's reason) — checked in the callback, each would look like a missing line.

**The days, by the checker's own finder** `daysOfCommit(changes): string[]` — written here, **not** lifted from
`logReversed`, which is left exactly as it is (lifting it would change nothing for the Undo, and the Undo's loop is too
narrow for this job). It maps:
- `days/<wk>#<di>` and `sched.mutes/<wk>#<di>` → that day;
- **`sched.book/<wk>#<di>` → that day** (the day's book: its sign-off boxes, its saved plans, which plan is live —
  `logReversed`'s loop gives this no day, so a plan renamed or deleted would never have gone red);
- `inputs/<iid>` → the input's span before and after;
- `plan` records: a calendar note (`pp:`) → its date before and after; **a day's title (`dm:<iso>`) → that day**;
- `lw.cell`, `lw.ledger`, `sched.issuance`, `sched.retraction`, `insights.role` → as `logReversed` reads them.
Read `state/sched-commit.ts` for the full list of the scheduler's record kinds first; any kind that names a day and is
not in this list is added, or put in the allow-list with its reason.

**Check, in `afterEach`,** after `elogFlush()`: for each stored commit and each of its days, a line exists with `step
=== elogStepId(seq)`, no `rv`, and `rowTouches(line, day)`. Failures are thrown there, as `{ type, day }`, so they land
on the test that caused them.

**What the checker cannot see, by design:** a command that names no day — a Logic or Admin setting. That gap is design
§8.4 and Q7; T-K6 (step 3a) pins it.

New file `src/ui/draft-count-nolines.test.tsx`, each `it(...)` titled with D4073, each set up through the app's own
doors (as `draft-count-fix4.test.tsx` does — never by writing the data directly), with `auditCommits()` on:
- red box: a flying line's jet (`data-lflag`), a programme item (`data-pflag`), a duty row (`data-drflag`), a sim row
  (`data-srflag`), a typed ground row (`data-grflag`); and **a ground row that came from an input: exactly one line,
  the input's own**;
- "Info only": a programme item (`data-pinfo`), a typed ground row (`data-grinfo`);
- ▲ and ▼ on a programme row, a ground row, a duty row, a sim row, a formation, a jet, a day note (`data-mvup` /
  `data-mvdn`);
- a drag through `ui/rowdrag.ts`'s drop for a row and for a wave (`applyMove` with the two addresses, wrapped as the
  handler wraps it);
- **a wave's in-time lines dragged into the other order: exactly one line, the box's own (`it:`), and no order line**
  (Astra 8);
- ⇅ Auto sort for each kind: `w` (a wave's lines, and a wave whose in-time lines alone are out of order), `d`, `s`,
  `g`, `p` (`data-sortsec`);
- a calendar note moved from one day to another: a line touches the day it **left** and the day it reached;
- the week's drag of a man from one day's place to another day's: a line on the day he **reached** (W12);
- Manage plans: a saved plan renamed; a saved plan deleted (W13, W14);
- the Inputs calendar, each its own `it(...)`: a day's remark set, changed and cleared (W15 — a line on that day each
  time, the words before → after); the people on a note put in another order (W16 — exactly one line, on the note's
  day); a day's notes dragged into another order (W17 — **exactly one line for the drag**, however many notes'
  records it rewrote);
- the sweep, one `it.each`: every other `data-` branch of `boardMbtn`, `boardChange`, `boardArmClick` and the week's
  handlers in `interactions.ts` that changes a day (add/remove rows, cancel, stores, MAIN / SPARE, Flies, in-time
  add/remove, traffic, wave kind, OIL blanket / item / person, plan create / switch, day template, version load, sign,
  clear, publish, unpublish, hide a warning, note public); **and beyond the board** (Opus 8): an input saved, edited,
  moved and deleted from its own window; a puck put on and taken off an input's row and the request door's drag
  (`ui/reqdoor.ts`); the ALL AVAIL window's switch of a man; a Leave War approve, move and take-back; a Quals tick.

Expected red today: W1–W17 of design §5 (W11 and W12 on the day check). The checker's finder reaches W15–W17 by
itself — a day's remark is `dm:<iso>`, and a note's order and its people's order are saved on its own `pp:<id>` record
(checked: `state/persist.ts`) — and they are named in the list as well, because no test drove those doors. **W13 and W14 are also asserted directly** —
"after the rename, the history holds a line on that day naming both names"; "after the delete, a line naming the plan
that went" — so they are red whether or not the checker's finder reaches the day's book. Anything else red is a new
finding: give it a line in 1b and tell the host.

**Then the whole suite as a probe:** add `auditCommits()` to the test setup behind `ELOG_AUDIT=1` and run the full unit
suite once with it on, output to a file. List every failing command type. Each is either a missing line (fix in 1b) or
a command that changes a day's record without changing what the day shows (say which, and why, in an allow-list inside
`elog-audit.ts`, each entry with its reason). When the run is clean, switch it on for every run (no env flag).
If that list is long or unclear, stop and report it to the host before going on — do not guess the allow-list.

### 1b. The writers

**The red box and "Info only" (W1–W7), `src/ui/board.ts`.** One helper beside `logRow`:
`logMark(di, key, what: 'flag' | 'info', on: boolean)` → `logAction(di, <placeholder words>, { key: ridKey(key, DAYS),
from, to, pl: what })`, `from` / `to` being `'off'|'on'` for the red box and `'no'|'yes'` for "Info only", as the
input's own two lines are. Called in each of the seven branches before `afterSchedMutate()`, with the key `markEdit` is
already given there. Not in the `onInputRow` branches — the input writes its own. Check `ds.pflag` / `ds.pinfo` on a
Common Programme row that came from an ALL AVAIL input: if it reaches these branches, route it as the ground twin is
routed and say so.
Check while there: which readers of the history by key now see these lines on the row's name or remarks box —
`elogFor`, `elogAllFor`, `elogKeySet`, `histbubble.ts`, `pendlist.ts`. They should show the line in the bubble and
light the dot; none may treat it as a change of the name or the remark (Fable 10). Report what each does.
**If any reader does read it as a change of the name or the remark** — the pending list printing "name: off → on", a
count of pending changes moving, an amendment mark landing on the name box — do not patch that reader: write the two
lines with **no key** instead (`logAction(di, words, { pl: 'flag:<the row's rid chain>' | 'info:<…>', from, to })`),
filed under "The day". `addrOf` then reads the address and the chain from the `pl` (design §2: one more row,
`flag:` / `info:` prefix, beside `order:`). Say which way was built; the choice goes into his look of the new lines.

**Row order (W8–W10), `src/ui/board.ts`, `src/ui/rowdrag.ts`.** One helper `logOrder(di, listId, sorted: boolean)` →
`logAction(di, <placeholder words>, { pl: 'order:' + listId })`, called where `applyMove` returned true (`board.ts`
~1005, `rowdrag.ts` ~302) and where a section's Auto sort changed something (`board.ts` ~1046, the `changed` branch),
before `afterSchedMutate()`.
- `listId`, from the move address (`engine/reorder.ts applyMove`): a wave's lines → the wave's `rid`; a formation's
  jets → the formation's `rid`; a duty block's rows → the block's `rid`; the day's waves `waves`; `ground`; `prog`;
  `sims.<kind>`; `notes`. Mint ids first with `ensureRowIds(DAYS)` as `logRow` does.
- **Not for a wave's in-time lines moved by a drag** — `moveInTime` already writes the box's line. A wave's Auto sort
  that reorders its in-time lines writes the wave's one "sorted" line.
- A section drag that changes display only ("Set default order?") writes nothing — it is not a change to the day.
- `engine/reorder.ts` itself is not touched.

**The calendar note moved (W11), `src/state/changelines.ts noteLines` (~525):** add `wdate: String(b.date || '')` to the
"moved" line.

**The drag across days (W12).** Find why the arrival writes no line (the write should pass `noteChange` with both
values). If it is a bypass of the funnel, fix the bypass — that is the bug `raptor-port/CLAUDE.md` names. The Undo that
leaves the man on both days is [DRAFT-COUNT-PREEXISTING] (5): fix it here only if the same cause; otherwise leave it
filed and say so.

**Manage plans (W13, W14), `src/ui/DraftsModal.tsx`:** inside the rename and the delete commands, where `ok` is true,
`logAction(di, <placeholder words>)` — no mark; each names no detail (design §2 row 21).

**The Inputs calendar (W15–W17), `src/state/changelines.ts`,** beside `noteLines`, in the same subscriber — these are
written from the command's own record of changes, as a note's lines are, so every door is covered:
- W15: in `changeLinesFor`, a `plan` change whose id (unit split off, `localOf`) starts `dm:` → one line on that day,
  `{ date: <iso>, sect: 'day', from: <words before or ''>, to: <words after or ''>, pl: 'dayrmk' }`.
- W16: in `noteLines`, when the people are the same set but `b.ids` and `a.ids` differ in order → one line,
  `{ date, sect: 'day', pl: 'order:calnote:' + <the note's id> }`.
- W17: **once a command, not once a note** — after the loop over the changes, if any `pp:` record changed only in its
  place in the list (`ord`; words, date and people the same), one line for each day so touched,
  `{ date, sect: 'day', pl: 'order:calnotes' }`. A note moved to another day is W11's line, not this one.
`addrOf` reads `order:…` by design §2 row 7 and `dayrmk` as its own address. The old count meets these as keyless
lines with a mark and no values, and counts nothing for them, as for the row-order line.

**The words.** Every line above is written with a named constant in one new place, `src/ui/histwords.ts`, holding the
**placeholder** text of design §5.1. Do not polish them. The host has the words drafted and reviewed (D2441) and shown
to him (D1625) before the pull request's look; a later one-line change sets them.

### 1c. Existing tests this step changes

- `reqdoor.test.tsx` and any test asserting an exact number of history lines after a red box, a row move or a sort: one
  more line now — update, naming D4073 ("give every confirmed omission a line").
- `draft-count-memo-shown.test.tsx` ("signed, then a ground row moved with no line") and the comment in
  `changesmodel.ts` ~991 rest on the move writing no line. Keep the test green for now by what it still proves; it is
  deleted in step 3 with the memo it tests.

Commit. Step 1 ends green.

## Step 2 — the new count, standing alone (design §2, §3, §9)

New file `src/ui/changescount.ts` (ordinary TS, 2-space, no semicolons). **Nothing imports it yet**, and it imports
nothing from `changesmodel.ts` — ever (Opus 5, Fable 2: no circle, and no back door to the live schedule through the
window's words).

It imports only: `ELOG`, `ELOG_REV` (below), `rowTouches`, `weekDates`, `isPersonKey`, `posOf`, `posCmp`, type `ELogRow`
(engine/editlog); `rowIdsOfKey` (engine/rowids); `placeOf`, `isList` (engine/canonical); `newToMeFn`, `SEEN_VER`
(state/changes); `me` (state/perms); `CURWEEK` (engine/waves); `UNIT` (engine/unitview). **No import of `DAYS`,
`INPUTS`, `SCHED`, `slots`, `publish`, `validate`, `warnhide`, the store's version, `changesmodel`.** T-K1 asserts the
import list by reading the file's text, and that `placeOf(` is never called with a second argument.

Two small additions elsewhere, both used from here on:
- `src/engine/editlog.ts`: `export let ELOG_REV = 0`, raised by one in `elogLoad`, `elogClear`, a sweep that removed
  lines, and `elogRemap`'s `apply` when it changed any key (Fable 9).
- `src/state/changes.ts`: `export function newToMeFn(pid = me()): (r: ELogRow) => boolean` — the same answer as
  `isNewToMe`, but the "marked one by one" list is made into a `Set` once, when the function is made (Astra 10).
  `isNewToMe` and `markSeen` stay; `markSeen`'s own filter may use it.

### 2.1 Functions, in the order to write them

1. `addrOf(r)` → `{ addrs: string[]; chain: string[]; input?: { iid: string; kind: 'self' | 'detail' | 'man' | 'whose'
   }; legs: Array<{ man: string; at: string; dir: 'off' | 'on' }>; seat?: string; whole?: boolean; publish?: boolean;
   rows?: string[] }` — design §2's table, **top to bottom, the first row that fits wins, in that order.** The last
   branch returns `addrs: ['line:' + r.lineId]`. No cache (design §9).
   - For D4076's step it also says what kind of line this is: `publish: true` on a `ver:pub` line, `withdraw: true` on
     a `ver:wd` line, `sign: true` on a row-5 line (signed or cleared), `plan: true` on a `whole:plan` line. A publish
     line's address is `ver`, as a withdrawal's is; whether it counts at all is `eOf`'s decision, not `addrOf`'s.
   - Row 12 (a man in or out of an input): `(r as any).one` and `pl === 'inp:<iid>:people'`; the direction from `pv`
     (two JSON lists of ids, before and after) and `sub`. A `pv` that will not read: no leg, the address stands.
   - Row 10 (`fld === 'whose'`) before row 12 and before rows 13–14.
   - Rows 17 and 18: `const pl = placeOf(r.key)`; `isList(pl)` → row 18, else row 17. The men are the line's raw
     `from` / `to` (the stored ids; `'—'` and `''` are "nobody").
   - **Check each list kind really shuffles** (programme crowd, a duty desk's extras, a ground row's extras, a sim's
     passengers) and that a fixed kind never does (take the holder off a desk that has extras: does an extra move into
     the holder's place with no line?). If a "fixed" place shuffles, it is a list for this purpose — report it.
   - **Prove no person-key line is written on a row that came from an input** (design §3.4; Opus 7): one test — a puck
     put on and taken off such a row through the request door writes only the input's people line. If one is written,
     report it; do not pass the live input rows to `placeOf`.
2. `eOf(day, rows, isNew, mine)` → the set E for one day — design §3.1 and §3.5, line by line:
   - **"on the day" is `onDayNow(r, day)` (item 8) everywhere in this function and after it — never `rowTouches`
     called directly (D4079).** For a line that is not an input's the two give the same answer;
   - index the Undo and Redo lines on the day by each step id they name; **for an input's line L, its events are
     every Undo or Redo line naming L's step, whatever dates those lines carry (design §3.5, R20);**
   - for a line L of someone else: its events are L and those lines, in `posCmp` order; apply §3.5's two cases;
   - **a publish line (`addrOf(L).publish`) — D4076, design §3.7 and §3.5:** while it stands (its last event on the day
     is the line itself or a Redo) it is **never in E**, seen or not. Undone (its last event is an Undo): the publish
     line is read as seen (D4077 — it is a spent line, item 7), so it is in E while its Undo's line is unseen — §3.5's
     ordinary second case, a seen change with an unseen event after it. **Inside `eOf` every ask "is this line new"
     goes through `isNew(L) && !spent.has(L.lineId)`,** also when a test passes its own `isNew`;
   - **the signatures a publish used — D4076, design §3.7, after the rest of E is made:** take every publish line that
     touches the day, **from all the day's lines — yours and other people's, seen and unseen, standing or undone** —
     and every `plan` line that touches it. A `sign` line in E is dropped when a publish line comes later than it in
     `posCmp` order with no `plan` line between the two. Write it as one small function, `usedByPublish(day, rows)`,
     returning the line ids to drop; it reads lines only — never `SCHED`, never a sign-off box;
   - Undo and Redo lines none of whose steps has a non-`rv` line on the day: group by their first step id; the group
     yields one synthetic entry `line:<the group's newest unseen lineId>` when §3.5's last rule says it counts.
3. `groupsOf(E, prefix)` → the details:
   - wholesale fold (§3.3): lines sharing `step` with a `whole` line take that line's address;
   - S = row ids of the `row:` lines in E; fold by chain (§3.3);
   - inputs (§3.4);
   - **Said plainly: the week's move pairing stays within one day.** A "left" on Tuesday is never paired with a
     "reached" on Thursday, in a day's count or in the week's. A man moved Tuesday → Thursday reads 1 on Tuesday, 1 on
     Thursday and 2 for the week (H-7, T-M9).
   - legs and pairing (§3.2): **per man and per day — the line's own date — also when grouping the week** (a man
     moved Tuesday → Thursday is never paired across the two days: 1 on each, 2 in the week); in order, the i-th "off"
     with the i-th "on"; where the two `at` differ, mark both lines as move legs and join their `m:` addresses; a
     fixed-seat line that is a move leg does not carry `k:<key>`. A leg from an input's people line (which can span
     days) is paired on each day it is on **now** (`onDayNow`, item 8 — D4079), with that day's legs only. **No seat numbering** — it was dropped on the
     blind read's advice; case 41 reads 1;
   - union-find over the addresses; a list replacement is two units, a fixed-seat replacement one;
   - returns the groups, each with its lines (for the tag and the tests).
   `prefix(r)` puts the line's own `date` in front of every `k:`, `m:`, `sign:`, `ver`, `order:` and `line:` address
   (a key carries its day's number, not its week); an input's and a row's ids are already unique.
4. `countDays(isNew?)` → per day of the loaded week `{ n, groups }`, and for the week: **the union of the seven days'
   E sets, as lines, grouped once** (design §6.1; Astra 1) — never §3.5 run over the week as one day.
5. The memo: `${ELOG_REV}|${ELOG.next}|${ELOG.rows.length}|${SEEN_VER}|${CURWEEK}|${UNIT}|${me() || ''}`; a test's own
   `isNew` bypasses it. With no `isNew` given, one `newToMeFn()` is made per pass.
6. Exports, named for what step 3 needs: `countDay(di)`, `countByDay()`, `countWeek(isNew?)`, `countedPlaces()` (for
   the OG tag: fixed seats as key → man, lists as `<list>|<man>`, inputs as iid → the men added), and
   `countFor(isNew)` → `{ byDay, week }` for headless tests.
7. **Spent lines — D4077, design §3.7.** `spentLines(rows)` → a `Set` of line ids: every publish line
   (`addrOf(L).publish`) among the rows, whoever made it, standing or undone; and, for each day, every id
   `usedByPublish(day, rows)` returns. Lines only — never `SCHED`, never a sign-off box, never the bookmark. Kept on
   the count's own memo key. Two exports beside it: `isSpent(row)` and `newForMeFn()` — one `newToMeFn()` and the set,
   answering **"new to me, and not spent"**. This is the one test the count (item 2), the window's two tabs and the
   button (step 3c) ask; nothing outside `state/changes.ts` asks the bookmark by itself after step 3. A withdrawal
   line, an Undo's or a Redo's own line, "Sign-offs cleared" and a signature no publish used are **not** spent.
8. **Where an input is now — D4079, design §3.1.** Lines only: no `INPUTS`, no `inputsOnDay`, no `elogInputDays`
   (T-K1's import list stands, and gains a line: the file's text never names `elogInputDays` or `inputsOnDay`).
   - `inputMoves(rows)` → made once a pass, kept on the count's memo key. Walk the rows oldest first.
     **A move line** is: `pl === 'inp:' + iid + ':dates'` (days after: `date`–`end`; days before: `wdate`–`wend`),
     or `fld === 'moved'` with `iid` set (days after: `days`, else `date`–`end`; days before: `wdays`, else
     `wdate`–`wend`). **Anyone's — the looker's too — seen or not.** A Leave War moved line joins every id in its
     `iids` into one group (a small union-find over input ids); every other line belongs to its `iid`'s group.
     A move line **stands** when no `rv` line names its step, or the latest such line in `posCmp` order is a Redo.
     Keep, per group, the standing move lines in order.
   - `isInputLine(r)`: rows 10, 12, 13, 14, 15 of design §2 — the line has an `iid` and its `pl` is `inp:<iid>` or
     starts `inp:<iid>:`, or it has no `pl`. A row-21 line that names a man and no input is not one.
   - `nowDays(r)` for an input's line → the days after of **the latest standing move line of its group later than
     `r`**; none → `r`'s own `days`, else `date`–`end`. For a move line `r` itself this places its **reached** half.
   - `onDayNow(r, day)`: not an input's line → `rowTouches(r, day)`. An input's line → `day` is in `nowDays(r)`;
     **and, for a move line, also when `day` is in its own days before** (`wdays`, else `wdate`–`wend`) — the half
     that stays (R14). For any other input line `wdate`–`wend` is **not** read: it is the span before the same save
     and says nothing the dates line does not.
   - A deleted input needs no branch: a delete's line is not a move line, so the last standing move still places
     every earlier line (R17).
   - Exports: `onDayNow`, `nowDays`, and `inputGroup(iid)` → every id joined with it (for `histbubble.ts`, step 3c).
   - **Report, do not settle:** a door that changes an input's days and writes neither kind of move line (step 1a's
     checker asks a line on both days of every such command); and whether a Leave War move that leaves part of a
     leave behind can be told from its line (design §7.3 lists it as a known low — R18).

### 2.2 Tests for this step — headless, on lines made by hand

New file `src/ui/changescount.test.ts`, in the shape of `changes-fresh.test.ts` (rows pushed into `ELOG`, "seen" a set
in the test). They cannot fail on today's count — the module does not exist — so red-first here is "the file fails to
import"; the tests that fail on **today's count** are step 3's, through the app's doors. One test for every row of
design §2's table (its address, its chain, its legs), and every case of design §11 that needs no running app. Among
them, each named by its ruling:

| Test | Holds |
|---|---|
| H-1 | the table's order: a note's `pub` line is not the note's words; a "whose" line is not a man added (Astra 4, Opus 11) |
| H-2 | §3.5, every row: none seen and undone → nothing; none seen, redone → counts; seen + Undo → counts; seen + Undo + Redo, both unseen → **counts** (D4073; Q3); seen, Undo seen, Redo unseen → counts; everything seen → nothing |
| H-3 | Astra 1: a two-line step, one line seen and one not, undone → only the seen line's detail counts |
| H-4 | Astra 1, the week: a move seen, undone, one day marked, redone → that day 1 and the week 1 |
| H-5 | **D4076, a publish undone (design §3.5):** a publish and its Undo, none seen → 1; the publish seen, the Undo not → 1; both seen → nothing; publish, Undo and Redo → nothing, seen or not (it stands); a publish undone and an Unpublish on one day → 1, not 2 (one address); a withdrawal and its Undo cancel. **D4077:** the publish unseen and its Undo seen → nothing; in every case here the publish line's id is in `spentLines` and the Undo's is not |
| H-14 | **D4076, the step by itself (design §3.7), each as lines made by hand:** four signatures then a publish → nothing; the same with the publish **made by the one looking** → nothing; a signature **after** the publish → 1; four signatures, a `whole:plan` line, four more, a publish → 5 (R1); a box signed, cleared, signed, then the publish → nothing (R2); four signatures, "Sign-offs cleared", four more, a publish → 1 (R3); a publish marked seen and the signatures not → nothing; `usedByPublish` reads no sign-off box (it is in the module T-K1 guards) |
| H-15 | **D4077, the spent set by itself (design §3.7 "Spent lines"), lines made by hand, nothing marked seen:** four signatures then a publish → all five ids in `spentLines`, and `newForMeFn()` says no for each, for a third person too; four signatures and no publish → none spent, each new; a signature **after** the publish → not spent, new; four signatures, a `whole:plan` line, four more, a publish → the first four not spent (R1), the last four and the publish spent; the publish **made by the one looking** → Hex's four spent; four signatures, a publish, a `ver:wd` line → the five still spent, the withdrawal new (R7 — named so in the title); a publish and its Undo → the publish spent, the Undo's line new; publish, Undo, Redo → the Undo's and the Redo's lines new (R8 — named so); "Sign-offs cleared" between two rounds, then a publish → that line not spent (K3 A); an amendment's publish line carries the same mark and is spent (R9 — named so) |
| H-16 | **D4079, the placing by itself (design §3.1), lines made by hand, each case named D4079 in its title:** (a) Hex's remark line dated Tuesday, then Saber's dates line Tue → Thu → Thursday 1, Tuesday nothing (his P2); (b) a second dates line Thu → Fri → Friday 1, Tuesday and Thursday nothing; (c) a dates line to a day of another week → `countFor` on this week nothing for it, on that week 1; (d) (a) then Saber's delete line → Thursday 1 (R17); (e) the remark and the dates line both Hex's → Thursday 1, Tuesday 1, the week 1 (R14); (f) (a) then an Undo line naming the move's step → Tuesday 1, Thursday nothing; then a Redo → Thursday 1 (R15); (g) the remark marked seen, then the move → nothing; (h) a `fld: 'moved'` line whose `iids` names a new id first and the remark's id after → the remark counts on the days that line reached (R18); (i) a dates line Tue–Thu → Mon–Fri after Hex's remark → 1 on each of the five (R16); (j) `onDayNow` equals `rowTouches` for a line with no `iid`; (k) Hex's remark, the move, then an Undo line naming the remark's step, none seen → Thursday nothing; with the remark seen first → Thursday 1 (R20) |
| H-6 | an Undo line with no change line on the day → 1 while unseen; nothing once seen |
| H-7 | §3.2, every worked case, with the numbers written there (cases 4, 5, 10–13, 37, 38, 41 of §11 — case 41 reads 1, pinned as the known "one low"); **a man moved Tuesday → Thursday: 1 on each day and 2 for the week (case 48)** |
| H-13 | reading 17: a step on Tuesday whose Undo line covers Monday and Tuesday, the Undo seen and the change not → Tuesday nothing (case 47; Q8) |
| H-8 | §3.3: every worked case; a Blue/Red answer with its wave mark folds, without it does not; a template's own step folds |
| H-9 | §3.4: an input re-timed and re-worded 1; a man added 2; filed for four 1; added then deleted 1 |
| H-10 | D4074, each as a line of Saber's after Hex's: the same detail; the same seat; the same crowd place; the other end of a meeting; another day's box; a put-back; a delete of the row — **Hex's detail still counts every time**, and nothing of Saber's counts |
| H-11 | a line that names no detail counts once; two such lines count twice |
| H-12 | the week: an input over three days counts 1 on each and 1 for the week |
| T-K1 | the import list, and `placeOf` with one argument |
| T-K3 | cost by work, not by a stopwatch: 2,000 lines, a cold count calls `addrOf` at most once a line a day it touches; a second read calls it not at all; **the same with the oldest line unseen and the 1,999 after it marked seen one by one — `newToMeFn` is made once and no list is searched** (Astra 10). The time is printed, and fails only past 200 ms (a guard against a runaway, not a budget — Opus 11) |

Commit. Step 2 ends green; the app is unchanged.

## Step 3 — the switch (design §4, §5.4, §6)

One step because it has to be: the marks change what the old count reads, so they, the re-pointing and the old count's
removal land together. It may be several commits if each builds and is green.

### 3a. The through-the-doors tests, written first and run red on today's count

New file `src/ui/draft-count-by-detail.test.tsx`. Each drives the app's real doors with two signed-in people (Hex
makes, Saber looks; the pattern of `draft-count-fix4.test.tsx`), asserts the heading's number (`chgDayNew`), then
presses the window's real "Mark all as seen" (`markSeen` with the tab's own new lines) and asserts nothing is left.
**Write them all before 3b; run them; put in the commit message which fail on today's code and with what number.**
"check" = run it on today's code and write down what it says; a test green before the switch still stays, because the
old count is about to be deleted.

| Test | Gap / ruling | Steps | Expect | Today's code (expected) |
|---|---|---|---|---|
| T-U1 | gap 1 — D4073, D3466 | Hex moves a man; Saber marks seen; Hex Undo | 1; clears | check — a built test already expects 1 (Astra 9) |
| T-U2 | gap 1 | …Saber marks the Undo seen; Hex Redo | 1; clears | check |
| T-U3 | D3462 | change + Undo, both unseen | nothing; both lines listed NEW; button enabled; clears | green |
| T-U4 | D4073 (Q3) | seen change; Undo + Redo unseen | **1**; clears | nothing — red |
| T-U5 | gap 6, reading 2 — D4076 as read in design §3.5 (a publish undone reads as an Unpublish does); D4077 for what the window lists | Saber saw four signatures; Hex publishes, Undo. **And once more with none of it seen** (design case 54). **Then Hex presses Redo, before any press of hers** (design case 58; R8 — named so in the title) | 1 each, and "New to you" lists **one line, the Undo** — never the publish, never a signature; clears. After the Redo: nothing on the heading; "New to you" lists two lines, the Undo and the Redo; the button enabled; clears | 0 — red |
| T-U6 | reading 3 (Q5) | an Undo over Tue and Thu; Saber marks Tuesday's window | Tue nothing, Thu still 1; Thu's press clears | check — built tests "C01" expect this already |
| T-U6b | Fable 11 | an Undo over Mon and Tue (neighbours): Monday's press | both clear — one line | check |
| T-U7 | §3.5 | seen step with two details, undone | 2 | check |
| T-U8 | §3.5 | Hex publishes, presses Unpublish, then Undo of the Unpublish — assert the sign-off boxes show as before the Unpublish | boxes back → the pair cancels unseen; **boxes not back → report, and the withdrawal's Undo counts as the withdrawal does (design §3.5)** | check |
| T-U9 | Astra 1 | case 39 of §11 (the Tue–Wed meeting) | Tue 1 | 0 — red |
| T-U10 | Astra 1 | case 40 (the week) | Tue 1, Thu 1, week 1 | check |
| T-U11 | Opus 4 | an input moved Tue → Thu and undone; a calendar note moved and undone: the Undo's line is on **both** days | on both | **green today — a guard, not a red-first test**: the Undo's writer already takes both dates from the record itself for an input and for a calendar note (checked). What is red today for the note is its own "moved" line on the day it left (W11, step 1) |
| T-C1 | gap 2 — D736 | Hex takes Bane off a crowd, then Ace who moved up | 2 | 1 — red |
| T-C2 | gap 2, D4074 | case 13: Hex takes Bane off place 2; Saber adds Viper who lands there | 1 | 0 — red |
| T-C3 | **D4074, D3466** | case 29: Hex takes Bane off; Saber, not having looked, puts Bane back herself | **1**; after her mark, nothing | 0 — red |
| T-C4 | D3466, D4074 | case 30: Saber marked it seen, then puts Bane back | nothing | check |
| T-S1 | D4074 | case 17: Hex changes a meeting's start; Saber only its end | 1 | check |
| T-S2 | **D4074** | case 18: Hex changes a start; Saber types her own there | **1**; Hex's line NEW in the tab; clears | 0 — red |
| T-S3 | **D4074** | case 27: Hex moves Tally SODB → MASS BRIEF; Saber puts Viper into MASS BRIEF | **1**; Tally's puck wears the OG tag, Viper's does not; clears, the tag gone | red (today: SODB only, no tag on MASS BRIEF) |
| T-S4 | D4074 | case 31: Hex moves X → Y; Saber moves him on, Y → Z | 1; no tag on Z | check |
| T-S5 | D4074 | cases 32–35: the wave name retyped; the note's words edited after it was made public; Tuesday's box signed after Monday's cleared; the meeting's other end extended | 1 each (Monday 1) | the first three red, by the old settling |
| T-S6 | D4074 | Hex changes a remark on a row; Saber deletes the row | 1 | check |
| T-S7 | D4074, D148 | case 36: seen step of two details, Saber types her own start, Hex Undo | if the Undo is refused: nothing new, and say so; if it goes through: 2 | check |
| T-S8 | D4073 | Hex changes Fri's start on Plan B; Saber switches to A, changes it, switches back | Hex's change still counts | check |
| T-N1 | gap 4 | each of: plan switched in, version loaded, day template, Sort all, "Sign-offs cleared", a calendar note, an OIL switch, a Leave War decision line, a plan renamed, a plan deleted | 1 each, never 0; clears | mixed — record |
| T-N2 | Fable 11 | a day template that copies Blue/Red answers | 1 | check |
| T-L1…L4 | gap 5 | a red box; "Info only"; a row dragged; Auto sort — by Hex | 1 each | 0 or check, after step 1 |
| T-L6 | gap 5 — W15 | Hex sets a remark on Tuesday on the Inputs calendar; then clears it | 1 after the first, still 1 after the second (one detail); clears | 0 — red (no line) |
| T-L7 | gap 5 — W16 | Hex puts a calendar note's people in another order | 1; clears | 0 — red |
| T-L8 | gap 5 — W17 | Hex drags a day's calendar notes into another order, twice | 1 (one order detail for that day's notes); clears | 0 — red |
| T-L5 | Astra 8 | a wave's two in-time lines dragged into the other order | 1 | check |
| T-P1 | **D4076** — a publish and the signatures it used count nothing | Hex signs all four boxes and publishes Monday; Saber has seen none of it | **nothing** — `chgDayNew` is 0 and the heading shows the History button, no count. **The window (D4077): "New to you" lists nothing, its number is 0, it reads "Nothing new to you on Monday.", and "Mark all as seen" is greyed; "All changes" lists all five lines, none wearing NEW; Monday's dot in the window's day picker is not lit; the week's window lists none of the five as new** | red — today reads 1 or more (D3957's rule is what is built) and lists the five as NEW — record the number |
| T-P2 | **D4076** (D3957 replaced) | Saber had marked the four signatures seen; Hex publishes | **nothing** (was 1) | red — today 1 |
| T-P6 | **D4076** — other unseen changes beside a publish still count | Hex changes a start and adds a remark on Monday, signs all four boxes and publishes; Saber has seen none of it. **Then** Hex changes another start after it went out | **2** before the later change — the two details, nothing for the signatures or the publish; **3** after it; clears | check — record today's number |
| T-P7 | **D4076** — Unpublish before you looked reads "1 new" | Hex signs four, publishes Monday, then presses Unpublish; Saber has seen none of it | **1** — the Unpublish alone; the day is a draft again; "All changes" lists six lines; **"New to you" lists one, the Unpublish — the publish and the four signatures stay not NEW though the boxes are empty again (D4077 as read, R7 — named so in the title)**; clears | check — record |
| T-P3 | D4049 | Hex signs CUR CK and clears it | 1 | check |
| T-P4 | D4073 | four signed, then "Sign-offs cleared" | 5 | record |
| T-P5 | **D4076** — your own publish stops the signatures it used counting (his page's P4; design Q6, answered) | Hex signs Monday's four boxes; Saber, without pressing "Mark all as seen", publishes Monday herself | **nothing** (the earlier plan expected 4); "New to you" lists nothing (D4077 — T-P13 holds the window) | check — record |
| T-P8 | D4049 as D4076 narrowed it | Hex signs four and nobody publishes → 4. Hex signs four, publishes, presses Unpublish; Pike then signs CUR CK again → 2 (the Unpublish, and a signature no publish used) | 4; 2 | check |
| T-P9 | D4076, R1 (Fable's reading — named so in the title) | design case 52: Hex gets Plan A signed, switches Monday to Plan B, gets B signed and publishes | 5 — A's four signatures and the plan switch; never nothing; "New to you" lists those same five lines, B's four and the publish not NEW (D4077) | record |
| T-P10 | D4076, K2 and K3 (not his rule) | design case 53: published, unpublished, signed and published again → 1. Design case 55: "Sign-offs cleared" between two rounds of signing, then published → 1. `it.todo('K2 B — an Unpublish overtaken by a later publish counts nothing, and its line is never NEW (D4077 as read)')`, `it.todo('K3 B — "Sign-offs cleared" goes with the publish, and is never NEW (D4077)')`. **No "to do" for K1: it is answered and built (T-P12)** | 1; 1 — and in each "New to you" lists that one line (the Unpublish; the "Sign-offs cleared" line) | record |
| T-P11 | D4076, R4 (Fable's reading) | On a published day Hex changes a start, gets the amendment signed and publishes it (AL1); Saber has seen none of it | 1 — the changed start; nothing for the amendment's signatures or its going out; "New to you" lists one line, the start (D4077 as read, R9) | record |
| T-P12 | **D4077** — the publish and the signatures it used are never NEW and never in "New to you"; "All changes" lists them. The title names D4077 | (a) Hex signs Monday's four boxes; Saber opens Monday's window and presses nothing. (b) Hex publishes Monday. (c) Hex changes a start on Monday. (d) Saber presses "Mark all as seen". **Once more with a member (`us`) looking in Saber's place** | (a) "4 new"; the tab lists four lines, each NEW; the button enabled (D4049). (b) no count; **the tab lists nothing and reads 0, the button greyed, with no press of hers; "All changes" lists five lines, none NEW; the same in the week's window.** (c) "1 new"; the tab lists one line, the start. (d) nothing; `markSeen` was given that one line only | red — today (b) lists five NEW lines |
| T-P13 | **D4077** — your own publish does the same for the signatures it used. The title names D4077 | Hex signs Monday's four boxes. Saber, who has not pressed "Mark all as seen", sees four NEW lines, then publishes Monday herself. Then Pike, a third person who has never opened the window, signs in | Saber: no count; the tab lists nothing, reads 0, the button greyed; "All changes" lists five lines — Hex's four without NEW, and her own. Pike: the same — no count, nothing in "New to you", five lines under "All changes" | red — today Saber's tab lists Hex's four as NEW, and Pike's lists five |
| T-P14 | **D4077**, design §9 — a spent line never holds the bookmark back | Hex signs four and publishes Monday, then changes a start on Tuesday. Saber presses "Mark all as seen" in the week's window | nothing new anywhere; **her saved bookmark has moved past the publish and keeps no line marked one by one** (read it back from the store: `extra` is empty) | **written with step 3c, red at the right moment:** green on today's code (today the press marks all six); red once the tab stops listing the spent lines; green again when `markSeen` steps over them. Put all three results in the commit message |
| T-M1 | gap 7 — D109 | a move | 1 (the window lists it under two items) | check |
| T-M2 | D4073 | a move dragged back by hand | 1 | 0 — red |
| T-M3 | D109 | a move, then another man into the place left | 2 | check |
| T-M4 | D109 | a swap across two cockpit seats; a swap across two programme crowds | 2 each | check — the built tests expect 2 |
| T-M5 | D113 | a man off a seat, another on | 1 | check |
| T-M6 | §7.3 (low) | case 41: Bane on seat 1, moved to seat 2, Ace on seat 1 | 1 — the known "one low", named in the title; never nothing; clears | check |
| T-M9 | D109 | case 48: Hex moves a man from Tuesday's place to a Thursday place | Tue 1, Thu 1, the week 2 | check |
| T-M7 | Astra 7 — D109 | case 37: Pike dragged from one meeting to another | 1 | check |
| T-M8 | D109 | a man taken off MET, and by a separate act put on SODB | 1 | check |
| T-I1 | D3956 | a meeting re-timed and re-worded | 1 | check |
| T-I2 | D736 | …and a man added | 2 | check |
| T-I3 | D736 | a meeting filed for four | 1 | check |
| T-D1 | gap 11 — **D4079** (his P2 "B"; the title names D4079, never D4049) | case 19: Hex adds a remark to Ranger's Tue meeting; Saber, not having looked, moves it to Thu through the input's own window | **Thu 1, Tue nothing; the week 1.** Thu's "New to you" lists Hex's remark, NEW; **Tue's "All changes" lists it without NEW and Tue's "New to you" does not list it (R21 — named so; `it.todo('J1 B — the remark leaves Tuesday\'s list')`)**; Tue's press leaves Thu at 1; Thu's press clears | red — today Tue 1, Thu nothing |
| T-D1b | **D4079**, design §6.1 (R22) | the same steps, History on: the meeting's Thursday row | the row wears a gold dot and its bubble's story (`storyOf`) holds Hex's remark and Saber's move; no cell on Tuesday answers for the remark | red — today the bubble on Thursday does not tell the remark |
| T-D7 | **D4079** — two moves in a row | case 59: …Saber then moves the meeting on, Thu → Fri | Fri 1; Tue and Thu nothing; Fri's press clears | red — today Tue 1 |
| T-D8 | **D4079** — across the week's edge (R19) | case 60: Hex adds a remark to a Friday meeting; Saber moves it to next week's Monday | the loaded week: every day nothing for it and `weekNew` nothing; load next week: Monday 1, its window lists the remark NEW, its press clears; back on the first week, Friday's "All changes" still lists it without NEW | red — today Friday 1 |
| T-D9 | **D4079** — the input deleted after the change (R17), D4074 | case 61: case 19, then Saber deletes the meeting | Thu 1 — the day it was last on; Tue nothing; **Thu's window lists the remark NEW (the list's widening, step 3c) and Thu's press clears it** | red — today Tue 1 |
| T-D10 | **D4079** — Hex moves it himself (R14) | case 62: Hex adds the remark, then moves the meeting Tue → Thu | Thu 1 (the meeting, once), Tue 1 (it left), the week 1; either day's press clears that day, the week's clears both | check — today's numbers should be the same; it stays as the guard that D4079 did not change them |
| T-D11 | **D4079** — a move undone (R15); seen stays seen | case 63: case 19, then Saber presses Undo → Tue 1, Thu nothing; Redo → Thu 1. Case 64: Saber marks the remark seen on Tuesday, then moves the meeting → nothing on any day | as written | red for the Redo half; check the rest |
| T-D12 | **D4079**, design §3.5 (R20), §7.2 | case 19, then Hex presses Undo on his remark (if D148 refuses the Undo because Saber has since changed the meeting, say so and keep the test as that refusal) | Thu nothing; Thu's window lists the remark and its Undo, both NEW, and the press marks both. With the remark seen before the move: Thu 1, and the press clears | check |
| T-D13 | **D4079** — every line of the input follows (R13), the OG tag (R23) | case 65: Hex puts Pike into the Tue meeting; Saber moves it to Thu → Thu 1, Pike's puck on the Thursday row wears the OG tag, Tue nothing. Case 66: Hex files a new meeting on Tue; Saber moves it to Thu → Thu 1, Tue nothing | as written | red |
| T-D14 | **D4079** — a Leave War move under a new record (R18) | case 67: Hex changes a remark on Ranger's Tuesday leave; Saber moves the leave to Thursday on the Leave War | Thu 1, Tue nothing; the leave's Thursday row tells the remark (the ids joined). `it.todo` naming R18's known low: part of a leave moved, the rest left behind | red |
| T-D15 | **D4079** — made longer, not moved (R16) | case 35: Hex extends a Tue–Thu meeting back to Monday; Saber extends its end to Friday | Mon to Fri 1 each, the week 1 | red — today Friday nothing |
| T-D2 | measured | a new line with four details | 1 | check |
| T-D3 | measured | an existing line's start + pilot + remark | 3 | check |
| T-D4 | D4073 | a start typed and typed back | 1 | 0 — red |
| T-D5 | D4073 | a row added then deleted | 1 | 0 — red |
| T-D6 | Astra 8 | Hex answers Blue/Red on a line, then removes its wave | 1 | check — a built test expects 1 |
| T-K2 | **D4073 "no change is hidden", D4047** (Fable 7) | a seeded run of 300 random edits through the real doors, by Hex **and by Saber, mixed**, with "Mark all as seen" pressed by Saber at random points. At each of her presses, keep a picture of each day **as it shows, not as it is stored**: the day drawn by the app's own builder for View-only Sched's working copy (its rows, people, times, remarks, marks, notes, order), its inputs as their rows print, its sign-off boxes as shown, its issued version — never the stored record, which can change with nothing visible changing (hidden row ids minted for rows that lack them). **For (a), by D4076: when a day's issued version in the later picture is not the one in the earlier picture and the day is out, the two pictures are compared without the sign-off boxes and without the issued tag — a day that went out, and the boxes that publish spent, show no count by his ruling. A day unpublished or un-done back to a draft is compared whole: it must read at least 1.** **Hex's random edits leave out Quals changes (design §8.3) and Logic-page changes (§8.4): both are named limits with their own pinned tests, and mixing them in would make this test fail for a limit already stated.** **(a)** after any later stretch in which only Hex changed things, every day whose picture differs reads at least 1; **(b)** after her press on each day, every day reads nothing; **(c)** the week's number is nothing exactly when every day's is; **(d), by D4077: at every check, for Saber and for Hex, no line whose mark is `ver:pub` is among the lines either one's "New to you" lists, and whenever a day's heading shows a count the tab for that day lists at least one line.** The test may read the live schedule; the count may not | pass | n/a |
| T-K6 | design §8.4 (Q7) | **the Logic limit, pinned by name:** Saber marks a signed, unpublished, OIL-earning day seen; Hex changes an OIL value on the Logic page. First assert the boxes really show empty (if they do not, the limit does not exist as described — report it and drop the test). Then: the heading reads nothing; the title says "known limit — a Logic change writes no line (D4073; Q7)". `it.todo('Q7 B — the Logic change writes a line on each day whose signatures it empties')` | pass | pass |
| T-K4 | gap 8 | the oldest unseen line pushed out by 2,000 newer ones: the count and the window both lose it — pinned as the known limit, named in the test's title | pass | pass |
| T-K5 | Fable 9 | two squadrons each with a full history: switch squadron — the counts are the new squadron's; a note deleted so another note's key renumbers — the count is worked out again | pass | check |
| T-X1 | D3466 | every row of T-U…T-D once more with a **member** looking | same numbers | check |

For T-K2 and D4079: its random edits must include moving an input to another day, by Hex and by Saber, and deleting
one. Property (b) — after her press on each day every day reads nothing — is then also the proof that a day's window
lists every line the count puts on that day (the widening of step 3c).

For T-K2 (a): a day may differ by a change Saber made herself — that is why the stretch compared holds only Hex's
changes. A change and its own Undo, both by Hex, both unseen, leaves the picture the same and may read nothing.

### 3b. The marks on lines already written (design §5.4)

- `src/ui/board.ts`, `src/ui/interactions.ts`: `{ pl: 'whole:plan' }` on the plan switch (~1927) and "Plan … created"
  (~2027); `{ pl: 'whole:tpl' }` on "Day template … applied" (~1868); `{ pl: 'whole:ver' }` on the version load
  (`interactions.ts` ~1880). No words change.
- `src/state/changelines.ts boundaryLines` (~628): `pl: 'ver:pub'` on "Published — …", `pl: 'ver:wd'` on "… withdrawn".
- `changelines.ts`, the `sched.notePub` line (~828): `pl: 'pub'`.
- `changelines.ts`, the Blue/Red line (~789): where `roleFormationName`'s walk finds the formation on the loaded week,
  also take its wave's `rid` and add `pl: 'role:<wave rid>.<formation rid>'`. Not found: as today.
- `changelines.ts logReversed` (~697): for each of the step's own lines add every day `rowTouches` would give it — its
  `date`–`end`, its `wdate`–`wend`, its `days`, its `wdays` (Opus 4). **This closes no hole known today**: for an
  input and a calendar note the writer already takes both dates from the record (checked; T-U11 is green before it).
  It is a guard for a line whose days its record does not give; keep it small, and drop it if it reddens anything.
- `src/engine/editlog.ts`: update the header comment for `pl` (every value now written) and `pv` (its one reader in
  the count: a people line's membership).

### 3c. The readers

In `src/ui/changesmodel.ts`:
- `chgDayNew`, `dayFresh`, `weekNew` become thin calls of `changescount.ts` (`changesmodel` imports `changescount`,
  never the other way), so `html.ts`, `Shell.tsx`, `ChangesWindow.tsx` import as before.
- `HOOKS.newToMe`: fixed seat — `countedPlaces()` by `ridKey(key)`, and the cell's man equals the puck's, as today; a
  list place — look up `placeOf(ridKey(key)) + '|' + slotVal(key)`; an input's row — the ground row whose `src` is a
  counted input, tagging the men its counted people lines added (today's way of finding that row, moved beside the
  hook; it places a tag and is outside the count). Still no tag on a published day or in a look at a version.
- **The NEW mark asks the count's own day test — D4079** (design §6.3): in `linesFor(dates, isNew)`, a row is new only
  when `isNew(row) && dates.some(d => onDayNow(row, d))` (step 2.1 item 8). **And the list is widened, never cut:**
  the rows `linesFor` starts from are `elogRowsForDates(dates)` **plus every loaded row with
  `dates.some(d => onDayNow(row, d))` that it does not already hold**, in the history's order. Nearly always that adds
  nothing; it is what lists a moved-then-deleted input's lines on the day the count puts them (T-D9). If T-D12 shows
  an Undo's line missing beside a followed line it plays, the widening takes that Undo line too. The default `isNew` becomes one `newForMeFn()` made per call
  (Astra 10 — the window's list paid the same cost) — **"new to me, and not spent" (D4077; step 2.1 item 7), so a
  publish line and a signature a publish used never wear NEW and are never among the tab's lines.** When a caller
  passes its own `isNew`, `linesFor` still takes the spent lines out (`&& !isSpent(row)`). `elogRowsForDates`, `elogInputDays`, `inputDetail`,
  `chgDayHasLines`, `linesOf` and its pairing are **not changed**.
- Delete the old count: `undoneSteps`, `signLine`, `publishVer`, `withdrawVer`, `isPubSwitch`, `netRows`, `netAll`,
  the block from "N NEW — WHAT YOU LAST KNEW…" to `freshOf` (the types `Place`, `Op`, `NewPlace`; `verPush`, `verPop`,
  `signedName`, `liveCell`, `owners`, `spanContains`, `newPlaces`, `placeOn`, `membership`, `unitsOf`, `freshOf`),
  `FRESH` / `freshMemo`, `storedBoxes`, `sameAll`, `SHOWN`, `shownBoxes`, `memoKey`, `dayCounts`, `chgDayCounts`,
  `ogPlaces`, and every import only they used — remove each only once the build says it is unused.
  `chgDayHasLines` keeps its own small memo on the new count's key **with the store's version (`getVersion()`) added**:
  it reads the live inputs, so it must not rest on every move of an input writing a line (the blind read's note).
- **The plain count (`all`) goes with it** — nothing on screen reads it **(checked)**. This is the one deletion the host
  may hold: ask before deleting. If held, keep `netRows`, `netAll`, `undoneSteps`, `publishVer`, `withdrawVer`,
  `isPubSwitch` and `chgDayCounts().all` exactly as they are, re-point only `fresh`, and say so.
- Rewrite the file's header and its long comment blocks to say what is true now — among them the three that state
  D3955 (~550, ~959, ~1094): the rule is D4074's — and the one that states D3957 (~552): the rule is D4076's. The same for `engine/editlog.ts` ~94. The old story is in the commits.

`src/engine/editlog.ts`, only now: remove `boxes` from `ELogRow`; the block in `push` (~551–555) that fills it; the
lines in `elogLoad` (~274–276) that read it; then the `SCHED`, `SIGN_ROLES`, `signShown` imports if nothing else in the
file uses them. A stored line that still carries `boxes` is demo data (D56): simply not read.

`src/ui/ChangesWindow.tsx`: no change to the list or the button's own code. The tab's number stays `fresh.length`
(D3958); with the spent lines out of `fresh` (D4077) it reads 0 on a day that only went out, the tab shows its own
"Nothing new to you on ‹day›." and the button is greyed — all as the window already behaves for an empty tab
**(checked)**. Search the file, `Shell.tsx`, `html.ts` and `histbubble.ts` for any other ask of `isNewToMe` /
`newToMeFn` and re-point each to `newForMeFn` / `isSpent`; report any found (the design found none in `histbubble.ts`).

`src/state/changes.ts`, for D4077 (design §9): `markSeen(rows, skip?)` — in the walk that moves `upto` forward, a
line for which `skip(row)` is true is stepped over, exactly as a line of your own is. The window passes `isSpent`.
`state/` must not import `ui/changescount`: the test comes in as the argument. Without it the bookmark stops at the
oldest publish in the history and every later mark is kept one by one. `isNewToMe` itself is not changed. T-P14 first.
**Q1 is not built**: `it.todo('Q1 A — the tab shows the heading\'s number')`; if he picks A it becomes
`dayFresh()[day]` (the week: `weekNew()`), one line.

`src/ui/histbubble.ts` — **changes for D4079** (design §6.1, R22; T-D1b, T-D14 first). Three places test an input's
line with `rowTouches(r, day)` and find it by the input's present id **(checked:** `storyOf` ~310, `seatInputLines`
~340, `refreshHistDots` ~513**)**. In each: the day test becomes `onDayNow(r, day)`, and "is this line the input's"
becomes "its `iid`, or one of its `iids`, is in `inputGroup(iid)`". Nothing else in the file changes — the one-man
rule (`one`, `sub`), the look-only rule and the one-dot-a-detail rule stay. `histbubble.ts` imports from
`changescount.ts`; `changescount.ts` imports nothing from `ui/`. The dots' pass builds its by-input map once, as it
does now.

### 3d. The tests that still hold the old rule — each named, each rewritten here

Run each file after 3c. For every assertion that changes, the commit message names the ruling. Never edit a number to
pass — each change traces to D4073 replacing D4048, D4074 replacing D3955, or D3501.

| File | What happens |
|---|---|
| `src/ui/changes-fresh.test.ts` (headless, 364 lines) | Calls `dayCounts(isNew).fresh` — re-point to `countFor(isNew)`. Keep every scenario; re-derive each number from the design. **Flips, each named:** "Saber drags back himself, seen or not: nothing" → unseen 1, seen nothing (D4074); **"D3955: … MASS BRIEF is not new, SODB still counts 1" → retitled D4074: 1, both places count, the move once**; "moves and … drags back, never seen: nothing" → 1 by hand, nothing by Undo (D4073); "the change seen; its Undo and Redo both unseen: nothing" → 1 (D4073); "cancels and un-cancels, unseen", "a row added then deleted", "a line added … then removed", "times typed 08:00 → 09:00 → 08:00", "a warning hidden and flagged again", "a Blue/Red answer given and changed back", "a person put in and taken out again", "an input added then deleted" → 1 each (D4073: put back by hand counts); "Hex publishes and withdraws it, or Undoes it, never seen: nothing" → withdrawn by hand 1 (D4076: Unpublish before you look), undone 1 (reading 2, design §3.5); **the block `describe('D3957 — a day someone else published that you have not looked at since')` (~line 283): every "1" for an unseen publish that stands becomes nothing, retitled D4076; any case there with signatures before the publish drops them too;** "withdrawing AL1 unseen puts it back to nothing" → 1. **The "alternating" test (~line 144: "Saber P1, Hex P2, Saber P3, Hex changes P1 → Saber 2 new, Hex 1 …") holds D3955 too** — its "Hex: P3 — Saber's P1 he has since set himself" expects 1 for Hex; under D4074 Hex reads 2 (Saber's P1 and P3 — his own later change to P1 settles nothing). Retitle with D4074; Saber's numbers in it are re-derived the same way. Its header comment loses D3955 and "what you last knew against what stands now". Its `all` assertions go with the plain count. |
| `src/ui/draft-count-fresh.test.tsx` (707 lines) | Keep every scenario; re-derive. **`describe('a published day (D3957, …)')` (~line 259) and its "D3957: Hunter signs and publishes Friday, nothing else changed: Saber sees "1 new"; seen: nothing" → nothing both times, retitled D4076; the header comment's D3957 becomes D4076.** **"D3955: Hunter moves a man X → Y (unseen); Saber moves him on himself, Y → Z: Y and Z are not new and wear no tag; X … still counts 1" → retitled D4074: 1, Hunter's move; no tag on Z** (T-S4). "Saber drags him back himself: nothing new" → 1 while unseen (D4074). "drags him back, never seen: nothing", "adds a ground item and removes it", "cancels … and restores it", "every structural add and its removal net to nothing", "published and unpublished …, never seen", "A3", "A8", "A22" and the like → by D4073. Those built on the saved `boxes` or on reading a sign-off box as it shows now ("A21f", "A23") lose that set-up: a signature counts until marked (D4049). Its header comment loses D3955. |
| `src/ui/draft-count-fix4.test.tsx` (566 lines) | **"D3 D3955 — a known save keeps the input on that day in your history" (two tests) and "D4 D3955 — the day of your own edit is known" (one test)**: the rule they hold — your own save makes someone else's change known — is gone. Keep the steps; the expected number becomes what D4074 and D4079 give (someone else's unseen line still counts — **on the day the input is on now, D4079; where the test's own steps moved the input, that is the day it was moved to, not the day the line was made for**); retitle with D4074 and D4079. "D1" (the window lists and marks every line behind the count) stays and must pass — it is §7.2. "D2" (compare the box after the last known action with the box now) is the old machinery: keep its scenarios with D4049's numbers. "D5"–"D8": re-derive; "D7 … all unseen: nothing is new" → by D4073. |
| `src/ui/draft-count-fix2.test.tsx`, `draft-count-fix3.test.tsx` | Written for "what you last knew against what stands". Keep every scenario; re-derive. "B1 … a wave name put back unseen … counts nothing" → by hand 1, by Undo nothing; "typing the old label alone leaves the change to night in place" → case 32. "B4", "C1" (a box signed again as you last knew it) → each box counts once until marked (D4049). "B3" (a removed wave takes its Blue/Red answer) → T-D6. A test that only pins the old machinery with no number a person sees is deleted, named in the commit with its reason. |
| `src/ui/draft-count-after-undo.test.tsx` | Its `all` assertions go with the plain count (if the host holds it, they stay). Its `fresh` assertions: change + Undo unseen stays nothing; the seen-then-undone case is T-U1. |
| `src/ui/draft-count-memo-cost.test.tsx`, `draft-count-memo-shown.test.tsx` | The memo no longer reads the sign-off boxes or the store's version: replaced by T-K3; delete both, naming D4073. |
| `src/ui/draft-count-surfaces.test.tsx` | Heading, ⓘ panel, picker dots, clock, the OG tag all read one number — keep; numbers re-derived. |
| `src/ui/changesmodel.test.ts` | Lines, items, groups, the window's pairing: unchanged, must stay green. **Not** green as written where it expects zero for an unseen put-back by hand or an undone publish through a count (Astra 9) — update those, named. The squadron-separation tests that go through `elogInputDays` stay as they are; the helper stays. |
| `e2e/changeswin.spec.ts` and the 7 browser tests red since chat 378 | Re-run after the build; fix those this build causes or cures; report the rest with evidence. |

**For D4079, in every file of this table and in `e2e/changeswin.spec.ts`:** find each test where someone else's change to an input is followed by a change of that input's days, and each that asserts an input's line is new, counted, dotted or told in a bubble on "its own day" after such a move (**not checked which exist** — the `D3`/`D4` tests of `draft-count-fix4.test.tsx` are the known ones). Each becomes "on the day the input is on now", the commit message naming D4079 replacing D4049's "day it was made for". A test with no move in it keeps its number. `histbubble`'s own tests: any that pins "an input's row tells only the lines dated that day" after a move is rewritten the same way.

**For D4077, in every file of this table and in `e2e/changeswin.spec.ts`:** find each assertion that a publish line, or a signature a publish used, is listed as new or wears NEW, or that "Mark all as seen" is enabled on a day where only those are unseen (**not checked which exist**). Each becomes "not NEW; under "All changes" only", the commit message naming D4077.

`npm run rulecheck`: add register lines for D4073's, D4074's, D4076's, D4077's and D4079's rules so each test above is named by its ruling.

Commit. Step 3 ends green.

## Step 4 — documents, in the same change

- `docs/ui-contracts.md` §The one changes window: the count's rule (design §1), the address table (§2) in short, what
  each surface shows (§6), **D4076's rule — a publish and the signatures it used count nothing, an Unpublish once (§3.7; the ruling's row names this note as a home)**, **D4077's rule — those same lines are never NEW and never in "New to you", "All changes" lists them, and the bookmark steps over them (§3.7 "Spent lines", §6.2, §9)**, **D4079's rule — a change to an input counts, is NEW, is dotted and is told in the bubble on the day the input is on now, followed from the history's own move lines (§3.1 "Where an input is now", §6.1, §6.3), and the day it left still lists the line without NEW**, the NEW mark's day, the known limits (§7.1, §8 — the Logic-page limit of §8.4 among them, by name); remove the "known state against now"
  description and every sentence that says your own change stops a detail counting.
- `docs/engine-rules.md` (history): the new lines (red box, information only, order changed, sorted, plan renamed,
  plan deleted), the marks of §5.4, the note's moved line on both days, the Undo's line reaching every day.
- `docs/data-schema.md` and `docs/data-model.md` (the EditLog entity): `boxes` removed; `pl`'s values; `pv`'s readers;
  a note for the database step — the count's input is "every line after the person's bookmark for the loaded days",
  and the order is the store's running number (§8.1, §8.2).
- `docs/file-map.md`: `src/ui/changescount.ts`, `src/ui/histwords.ts`, `src/test/elog-audit.ts`, the new test files,
  each test file deleted.
- `docs/feature-impact.md`: the changes window / day heading row — every command that changes a day must write a line
  on that day (the checker's name), and a new kind of line needs a row in `addrOf` or it counts once by itself.
- `docs/held-by-tests.md` / the scheduler page: nothing leaves the page in this build. **The page's lines that still
  say "not built — [DRAFT-COUNT-HANDOVER]"** (§History and undo, and the "Settled" line for D338) go stale with this
  build: list them for the host, for Astra's rule-line pass (D4037) — do not reword them here (Opus 11, Fable 12).
- `OUTSTANDING.md` [DRAFT-COUNT-HANDOVER]: built state; Q1, Q3, Q5, Q7 and Q8 open; Q2 and Q6 answered by D4076 and built; K1 answered by D4077 and built; K2 and K3 of design §13 open; **Q4's case answered by D4079 and built; J1 and J2 of design §13 open; readings R12–R24 for him to strike;** readings R1–R4 and R6–R11 for him to strike (R5 replaced by D4077); R10 (a change and its Undo that cancel, under Q1's "A") and R11 (the window opening on an empty tab) named for the host to put to him; the Logic limit (design §8.4) written under [HIST-PER-PAGE] as well; the new lines' words waiting on his look; filed:
  the OIL switch lines' address (reads 2 for off-and-on), the plan a line belongs to, the 2,000 limit and the clocks
  for the database step. [DRAFT-COUNT-PREEXISTING]: (2) and (4) closed by step 1; (5) as step 1 left it.
- `npm run docsize` before ending the turn.

## What "done" is for the builder

Finish with the executor's footer (Status / Changes / Checks / Open items / Readings). Under **Readings** list each of
design §10's readings (nineteen; D4076's R1–R4 and R6; D4077's R7–R11; D4079's R12–R24 — all in §13) that the build touched, and anything found that the design did not foresee — especially:
- a list place that does not shuffle or a fixed one that does (step 2.1);
- a person-key line written on a row that came from an input (step 2.1);
- a command the checker caught, and the allow-list with each reason (step 1a);
- T-U8's answer (do the boxes come back when an Unpublish is undone);
- for D4076: what the Unpublish button does to the four boxes (design §3.7 takes them as emptied), whether an
  amendment's publish uses signature lines on the same four boxes (R4), and whether a signature line can be told from
  its plan after all (R1) — if it can, say so before building R1's limit;
- for D4077: every place found that asks whether a line is new, and which test each now asks; whether any gold dot
  or bubble was lit by a signature's or a publish's line before the build (the design found neither line carries a
  key); which tab the changes window opens on when nothing is new (R11 — report it, change nothing);
- for D4079: every door found that changes an input's days, and the line each writes (a door writing neither a
  "dates" line nor a Leave War "moved" line is a finding); whether a Leave War move that leaves part of a leave behind
  can be told from its line (R18); T-D12's answer (does D148 refuse Hex's Undo of a remark on a meeting Saber has
  since moved); whether the window's built list already carries an Undo's line beside a followed line; what the
  meeting's row showed in its bubble before and after (R22);
- T-S7's answer (does D148 refuse that Undo);
- what each key reader does with a red box line (step 1b).

## What is not in this build

- The tab's number (Q1) — after his answer. (Signatures and a publish, Q2, **are** in this build: D4076.)
- The "B" side of K2 and K3 (design §13) — after his answers. (K1's "B" **is** in this build: D4077.)
- Anything for R10 or R11 (design §13): a change and its Undo that cancel still list two NEW lines under a heading
  with no count, and the window opens as it does today.
- The "B" side of J1 and J2 (design §13) — after his answers: a line still listed, without NEW, on the day its
  input left; a calendar note's change staying on the day it was made for when the note is moved.
- Any change to a history line's words for D4079: a followed line still names the date it was written for.
- The final words of the new lines — placeholders until his look.
- An address for the OIL switch lines, the Leave War's record ids, a calendar note's id — each would turn a "2" into a
  "1"; D4073 accepts "counts once" for them. Filed.
- Which saved plan a line belongs to.
- Anything for the 2,000 limit or two clocks.
- The heading's look, the History button, "To sign / To publish" — built already on this branch, untouched.
- The first design's start-and-end mark on an input's times line, its settle keys and its plan wall — dropped with
  D4074.
