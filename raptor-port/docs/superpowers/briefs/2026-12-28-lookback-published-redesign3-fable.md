**The order's first sentence:** "Not a walk: a design." It goes on: "Redesign one small piece of this app: whose name "To go out" shows after a PLAN is switched, copied or come back to."
**Its last sentence:** "This is the last sentence of the order: design it so that looking at a plan, or copying one, can take nobody's name."
**The commit my copy is of (`COPY-OF.txt`):** 91b57c5a7733de7dd73a0053b70896a75621ee83.

**In short.** The trial is built and passes: the host's failing test, today's `whodid*` and `waiting` tests, my 32 roads, and a random run of three people held against a check of its own. In all, 41 single files with 1,158 tests pass on the exact final files. Not done: no type check, build, browser or whole suite. One choice is his, at the very end.

---

## 1. Five sentences for him

1. A day with several plans is not built in the order things were pressed: each plan has its own run of changes, and a copy shares its original's run up to the moment it was copied.
2. The app kept only the order of presses, and each time the list opened it worked out afresh which plan every change belonged to, from the plans' short labels in the history.
3. Those labels are used again after a plan is deleted, a copy looks the same as a switch, and the first copy of a day leaves a plan that had no label, so every mend taught the working-out one more case and the next case fell through; that is why the wrong name kept coming back round plans and nowhere else.
4. What changes: the moment a plan is set aside or brought back, the app writes down once which run of changes that plan carries, and the list only follows those notes; it never works a plan out again.
5. A copy brings no plan back, so it writes nothing that can move a name, and where a note is missing the list says "earlier" instead of naming anyone.

---

## 2. The design

### 2.1 Why plans breed it (for the builder)
`onThisPlan` replays `did.plan = [was, now]` out of the history to guess which acts built the live day. That pair records what was pressed, not which acts a plan carries. Any id it has not seen falls back to "all acts in time order", which re-admits a switch's whole diff under the switcher. A copy's new id, an id reused after a delete, and the id-less first plan all take that road.

### 2.2 What is kept, where, by which function
- **On each parked plan**, in the day's book record: `parked: [ticket, issue]`. `parkedNow(di)` in `engine/drafts.ts` sets it at the three places the live day is stowed (first "+ Alt Plan", later "+ Alt Plan", switch). The ticket is unique and is never the plan's id. The issue is -1 not out, 0 the Original, n for ALn.
- **On the history line of the step that parks or puts in**, inside its existing `did[iso]`: `park` and `put`. `plansIn` in `state/changelines.ts` writes them from the command's own before and after of the book record, so no door has to say anything.
- **On the "Edit history cleared" line**: `holes`, only when a putting-in was among the lines cleared (`elogSweep`).
- No store of its own: the stamp rides the book record and the links ride history lines, so Undo, Redo, reload and the week bring them back as they bring those.

### 2.3 How the name is decided
Writing, as the step is done:
1. Every stow stamps the plan with a fresh ticket and the issue number.
2. A plan that is not live after the step, and was live before or is new, is **parked**: `park[ticket]` is the lineId of the putting-in the live day stood on (`''` none, `'?'` not known).
3. A plan parked before and live after is **put in**: `put.of` is its ticket, and `put.base` is what it differed by from the issued day before anything was done on it since.
   - Parked before the day went out as it now stands (stamp names an earlier issue, or its parking record stands before the publishing line): the base is measured fresh.
   - Parked since, record found: the base is copied from the putting-in its stretch began with.
   - Parked since, no record, or no stamp: `{ of: '' }`, nothing known.
4. A copy only parks. Delete and rename write nothing.

Reading, when the list opens:
1. `elogStanding`: which lines stand, where the day went out, and the first place past a hole.
2. `lineOf`: with no putting-in standing, every line of the day. Otherwise the newest putting-in to now, then back link by link, one stretch for each time that plan (or the plan it was copied from) was the live day. A missing link stops the walk.
3. `actsOf`: the base as the first act, under the newest putting-in; then each line of those stretches after the day went out.
4. `handsOf`: its matching is unchanged; no act for a change means "earlier".

The order's fault on this code: Saber's line L1; Hunter to A is L2 (`park {tB: ''}`); Hunter back to B is L3 (`put {of: tB}`, `park {tA: L2}`); "+ Alt Plan" is L4 (`park {tB2: L3}`, no `put`). The reader finds L3, follows `tB` to L2, takes the lines before L2, and has L1 as the only act: Saber, 09:00. L4 adds only a `park`, which the reader never turns into an act.

### 2.4 Record shape and signatures
```ts
// engine/schema.ts
export type DayDraft = { id: string; name: string; d: Day; sign?: SignSet; signBind?: …; parked?: [ticket: string, issue: number] }

// engine/waiting.ts
export type Did = { at?: Record<string, [was: string, now: string]>; of?: Record<string, ListDid> }
export type DayDid = Did & { put?: { of: string; base?: Did }; park?: Record<string, string> }
export type Act<R> = { by: R; did: Did; when?: number }
export type Told = { lineId: string; did?: Record<string, DayDid> }
export function whatChanged(was: Day, now: Day, di: number): Did | null                      // body unchanged
export function lineOf<T extends Told>(rows: readonly T[], iso: string, active: (r: T) => boolean, wall = 0): { put: number; at: number[] }
export function actsOf<T extends Told>(rows: readonly T[], iso: string, line: { put: number; at: number[] }, out: number): Act<T>[]
export function handsOf<R>(acts: readonly Act<R>[], issued: Day, live: Day, di: number): Hands<R>   // acts now arrive in build order

// engine/editlog.ts
ELogRow: holes?: Record<string, number>; dark?: 1          LineAt: holes?: Record<string, number>
export function elogStanding(di: number, iso: string): { active: (r: ELogRow) => boolean; out: number; wall: number }
export const elogTicket = (): string

// state/changelines.ts (module-private)
type Plans = { pid: string; put?: NonNullable<DayDid['put']>; park?: NonNullable<DayDid['park']> }
function plansIn(env: CommitEnvelope, book: any, pid: string | null): void
function planPutIn(from: any, untold: string | undefined, di: number, iso: string, rows: readonly ELogRow[], active: (r: ELogRow) => boolean, out: number): NonNullable<DayDid['put']>
```

### 2.5 What goes, stays, changes
- **Goes:** `onThisPlan` and `cameToNothing` (25 lines); the `plan` pair with its writer (`planOf` in `takeIn`) and reader; the list's own copy of "which lines stand, where the day went out".
- **Stays untouched:** `whatChanged`, all of `handsOf`'s matching, the list's items, words, order and count, the untold-change maps for days and hidden warnings, and the record rule.
- **Changes:** the head of `handsOf` (2 lines); `takeIn` (1 line calls `plansIn`); `elogDidNow` (1 line); `didIn` reads `put` and `park` and refuses a day still holding `plan`; `elogLoad` and `elogSweep` (holes); `historyFor` (3 lines); `personEdit` (2 lines).
- **`personEdit`'s change keeps today's answer:** a person deleted or posted out while a plan was parked is still named for whoever deleted them, not whoever puts the plan in.

### 2.6 The real code (comments trimmed; whole in the patch)
```ts
// engine/waiting.ts
export function lineOf<T extends Told>(rows: readonly T[], iso: string, active: (r: T) => boolean, wall = 0): { put: number; at: number[] } {
  const did = (i: number) => (active(rows[i]!) ? rows[i]!.did?.[iso] : undefined)
  let put = rows.length - 1
  while (put >= wall && !did(put)?.put) put--
  if (put < wall) put = -1
  /* the stretches, newest first: each from its putting-in (or the wall) up to, not with, the line that parked it (or now) */
  const runs: [from: number, to: number][] = []
  let parks: Map<string, number> | undefined, puts: Map<string, number> | undefined
  for (let s = put, to = rows.length; ;) {
    runs.push([s < 0 ? wall : s, to])
    const ticket = s < 0 ? '' : did(s)!.put!.of
    if (!ticket) break
    if (!parks) { parks = new Map(); puts = new Map(); rows.forEach((r, i) => { const d = did(i); if (d?.put) puts!.set(r.lineId, i); for (const k of Object.keys(d?.park ?? {})) parks!.set(k, i) }) }
    const p = parks.get(ticket), on = p == null || p > s ? '?' : did(p)!.park![ticket]!
    if (on === '?') break
    const a = on ? puts!.get(on) : -1
    /* its putting-in kept but not standing, or not before it: not known. Not kept at all: it went with all that was older */
    if (a == null ? rows.some(r => r.lineId === on) : a >= p!) break
    to = p!
    s = a ?? -1
  }
  const at: number[] = []
  for (const [from, to] of runs.reverse()) for (let i = from; i < to; i++) if (did(i)) at.push(i)
  return { put, at }
}
export function actsOf<T extends Told>(rows: readonly T[], iso: string, line: { put: number; at: number[] }, out: number): Act<T>[] {
  const acts: Act<T>[] = [], base = line.put > out ? rows[line.put]!.did![iso]!.put!.base : undefined
  if (base) acts.push({ by: rows[line.put]!, did: base, when: line.put })
  for (const i of line.at) {
    const { at, of } = rows[i]!.did![iso]!
    if (i > out && (at || of)) acts.push({ by: rows[i]!, did: { ...(at && { at }), ...(of && { of }) }, when: i })
  }
  return acts
}
export function handsOf<R>(acts: readonly Act<R>[], issued: Day, live: Day, di: number): Hands<R> {
  const by = acts.map((a, i) => a.when ?? i)      // when each was done            (the rest of the body is as it stood)
```
```ts
// state/changelines.ts — in takeIn, after the loop over the day records:
for (const c of env.changes as any[]) if (c.collection === 'sched.book' && !same(c.before?.cd, c.after?.cd)) plansIn(env, c, pid == null ? null : String(pid))

const ticketOf = (plan: any): string => (Array.isArray(plan?.parked) && typeof plan.parked[0] === 'string' ? plan.parked[0] : '')
function plansIn(env: CommitEnvelope, book: any, pid: string | null): void {
  const id = String(book.id), { unit, local } = split(id), [week, n] = local.split('#'), di = +n!
  if (pid == null || unit !== UNIT || week !== CURWEEK || !dayApproved(di)) { UNTOLD.plan.delete(id); return }
  const iso = dayIso(week!, di), b = book.before ?? {}, a = book.after ?? {}
  const was: any[] = Array.isArray(b.dr) ? b.dr : [], now: any[] = Array.isArray(a.dr) ? a.dr : []
  const held = UNTOLD.plan.get(id), mine = held && held.pid === pid ? held : undefined, t: Plans = { pid, ...(mine?.park && { park: { ...mine.park } }), ...(mine?.put && { put: mine.put }) }
  const { active, out, wall } = elogStanding(di, iso), rows = ELOG.rows
  const parked = now.filter(x => x && x.id !== a.cd && ticketOf(x) && (x.id === b.cd || !was.some(y => y && y.id === x.id)))
  if (parked.length) {
    const on = mine?.put ? '?' : rows[lineOf(rows, iso, active, wall).put]?.lineId ?? ''
    for (const x of parked) (t.park ??= {})[ticketOf(x)] = on
  }
  const from = was.find(x => x && x.id === a.cd && x.id !== b.cd)
  if (from) {
    t.put = planPutIn(from, mine?.park?.[ticketOf(from)], di, iso, rows, active, out)
    /* the day's untold change starts again: from the plan as it was parked to the day as the step left it */
    const day: any = (env.changes as any[]).find(c => c.collection === 'days' && String(c.id) === id)
    if (day?.after != null && from.d != null) UNTOLD.days.set(id, { pid, was: from.d, now: day.after })
    else UNTOLD.days.delete(id)
  }
  if (t.park || t.put) UNTOLD.plan.set(id, t)
}
function planPutIn(from: any, untold: string | undefined, di: number, iso: string, rows: readonly ELogRow[], active: (r: ELogRow) => boolean, out: number): NonNullable<DayDid['put']> {
  const ticket = ticketOf(from), then = ticket ? Number(from.parked[1]) : NaN, ver = dayCurVer(di), issue = ver == null ? -1 : verSeq(String(ver))
  if (!ticket || !Number.isInteger(then)) return { of: '' }
  let p = -1                                                              // the line that keeps the record of its parking
  if (untold == null) for (p = rows.length - 1; p >= 0 && !(active(rows[p]!) && rows[p]!.did?.[iso]?.park?.[ticket] != null); p--);
  if (then < issue || (p >= 0 && p < out)) {
    const snap: any = daySnapOf(di, ver), base = snap?.d && from.d ? whatChanged(snap.d as Day, from.d as Day, di) : null
    return { of: ticket, ...(base && { base }) }
  }
  const on = untold ?? (p >= 0 ? rows[p]!.did![iso]!.park![ticket]! : null)
  if (on == null) return { of: '' }
  const at = on && on !== '?' ? rows.findIndex(r => r.lineId === on) : -1
  const base = at > out && active(rows[at]!) ? rows[at]!.did?.[iso]?.put?.base : undefined
  return { of: ticket, ...(base && { base }) }
}
// elogDidNow, last call:
told(UNTOLD.plan, t => ({ ...(t.put && { put: t.put }), ...(t.park && { park: t.park }) }))
```
```ts
// engine/drafts.ts
const parkedNow = (di: number): [ticket: string, issue: number] => {
  const ver = dayApproved(di) ? dayCurVer(di) : null
  return [elogTicket(), ver == null ? -1 : verSeq(String(ver))]
}
// first "+ Alt Plan":   const a = { id: newId(list), name: nextName(list), d: clone(DAYS[di]), ...signSnap(di), parked: parkedNow(di) }
// later "+ Alt Plan":   if (cur) { …; cur.parked = parkedNow(di) }
// draftSelect:          if (cur) { …; cur.parked = parkedNow(di) }
```
```ts
// engine/editlog.ts
export function elogStanding(di: number, iso: string): { active: (r: ELogRow) => boolean; out: number; wall: number } {
  const undone = undoneSteps(), rows = ELOG.rows
  const active = (r: ELogRow) => !r.rv && !(r.step && undone.has(r.step))
  const ver = dayCurVer(di), seq = ver == null ? null : verSeq(ver)
  const published = seq == null ? '' : `Published — ${seq ? 'AL' + seq : 'the Original'}`
  let out = -1, wall = 0
  rows.forEach((r, i) => {
    if (published && active(r) && r.date === iso && r.sect === 'day' && r.lbl === published) out = i
    if (r.dark) wall = Math.max(wall, i + 1)
    const lost = r.holes?.[iso]
    if (lost != null) while (wall < rows.length && rows[wall]!.t <= lost) wall++
  })
  return { active, out, wall }
}
let TICKET_N = 0
export const elogTicket = (): string => `${PAGE}.p${(++TICKET_N).toString(36)}`
// didIn:
const good = (d: any) => obj(d) && did(d) && !d.plan && (!d.put || (obj(d.put) && typeof d.put.of === 'string' && (!d.put.base || (obj(d.put.base) && did(d.put.base)))))
  && (!d.park || (obj(d.park) && words(Object.values(d.park))))
// elogLoad:
if (x.did != null && Object.keys(did ?? {}).length !== (x.did && typeof x.did === 'object' ? Object.keys(x.did).length : -1)) r.dark = 1
const holes = x.holes && typeof x.holes === 'object' && !Array.isArray(x.holes) ? Object.entries(x.holes).filter(([iso, t]) => isoOk(iso) && Number.isFinite(t)) : []
if (holes.length) r.holes = Object.fromEntries(holes) as Record<string, number>
// elogSweep, inside the door:
const holes: Record<string, number> = {}
for (const r of gone) {
  for (const [iso, d] of Object.entries(r.did ?? {})) if (d.put) holes[iso] = Math.max(holes[iso] ?? 0, r.t)
  for (const [iso, t] of Object.entries(r.holes ?? {})) holes[iso] = Math.max(holes[iso] ?? 0, t)
}
if (text) logAction(null, text, { date: todayIso(), sect: 'day', ...(Object.keys(holes).length && { holes }) })
```
```ts
// ui/pendlist.ts — historyFor
const { active, out: boundary, wall } = elogStanding(di, iso)
const acts: Act<ELogRow>[] = actsOf(rows, iso, lineOf(rows, iso, active, wall), boundary)
// personEdit
const hand = h.hands.person(u, place, person, on), brought = !!hand?.did?.[weekDates(CURWEEK)[h.di] || '']?.put
const by = (brought && !on && deletedBy(h, person)) || hand || (!on && deletedBy(h, person))
```

---

## 3. Every road: who is named

People: Saber (142's master admin), Hunter (142's second admin), Kestrel (149's admin, given Plan of 142 by Saber; she plays the order's Hex). Every line was run as a test on the final code unless it says otherwise.

1. **Switch:** whoever puts the plan in, with the switch's time, for what that plan held as the day went out; nobody for anything else.
2. **Switch and back:** the plan come back to reads as it was left. The order's case stays Saber, 09:30, after three looks running.
3. **Switch by one, back by another:** changes keep their makers. What the plan held as the day went out takes the name and time of the one who came back (the order's first reading; see the choice at the end).
4. **"+ Alt Plan" as the day's first press:** nobody new; every line keeps its maker and time.
5. **"+ Alt Plan" after a look (the fault):** still Saber.
6. **"+ Alt Plan" twice running:** the same.
7. **"+ Alt Plan" from Plan A after B was changed:** nothing waits on A or its copy; B's change is still Saber's on B.
8. **A change on the copy, then back to the original:** the original does not show it; back on the copy it shows under its maker with its own time.
9. **The same change on two plans by two people:** on each plan, the one who made it there. Where one plan held it as the day went out: whoever puts that plan in, not the one who typed the same thing on the other.
10. **Saber changes, Hunter copies, Kestrel changes further on the copy:** Saber's are Saber's, Kestrel's are Kestrel's, Hunter is named for nothing.
11. **A rename:** no line moves.
12. **A parked plan deleted, down to one, "+ Alt Plan" again:** the day keeps its names; the new plans, which take the old ids, carry only their own changes.
13. **Plans made before the day went out and after, three and four:** before, whoever puts it in; after, a copy carries its original's makers up to the copy.
14. **Undo and Redo:** of a switch, as if it had not been made, then made again; of a copy, no name moves; of a change between, it goes and returns under its maker.
15. **A reload, the week left and come back to:** same names and times. Run by leaving the week, returning and reading the history again from what is saved. A real page reload in a browser is traced only.
16. **An older version loaded onto a plan:** whoever loaded it, and it stays theirs on that plan through others' looks.
17. **Publish and Unpublish between two switches:** three orders run.
    - An amendment out: nothing waits. A plan put in after it: whoever puts it in.
    - Taken back: what waited waits again under its own makers.
    - Taken back and put out again under the same number: a plan parked before is whoever puts it in.
    - Other orders are traced only: the one who put the plan in, or "earlier".
18. **A change put back by hand on one plan:** not on the list, there or after a look; made again, its new maker and time.
19. **A line typed again on one plan:** whoever typed it, still after another's look.
20. **A posting out, or a deletion, while the person's plan is parked:** whoever set the posting or deleted them, with that time, not whoever puts the plan in. Four cases run, parked before and since.
21. **The history's limit reached between:** what the lost lines did reads "earlier". Run at the real 2,000 by presses and with the limit lowered.
22. **Another squadron's admin who may plan this one:** named like anyone (Kestrel).
23. **Traffic window words not yet told when the plan is switched:** on that plan they read "earlier", never the one who comes back. Run only by forcing the order with direct calls; I did not check whether a browser allows it.
24. **History cleared, or a putting-in record that will not read:** "earlier".

---

## 4. What I ran

**On the code as it stood**

| Check | Result |
|---|---|
| The host's failing test | 1 failed, 1 passed: "a copy after a look" names Hunter, not Saber |
| My roads test, 31 at that run | 11 failed, 20 passed; 2 of the 11 call the trial's own functions, so 9 are real |
| My random run | fails at seed 2: two lines read "earlier" where the table says Kestrel |
| Real limit by presses (2,010 changes between) | Hunter is named for Saber's change |
| Whole history cleared between | Hunter is named for Saber's change |

The 9 real failures:
- Wrong name: the copy after a look; the lowered limit; the history cleared; the same change on two plans; Traffic words (forced), which name the one who comes back.
- Name lost to "earlier": a copy of a plan that brought something; four plans.
- The last two are the same-change setup again, and a no-plans clear test whose expectation I later changed, so it shows nothing about today's code.

**On the trial's final files**

| Check | Result |
|---|---|
| The host's failing test | 2/2 |
| `whodid.test.tsx` | 29/29 |
| `whodid-twohands` | 20/20 |
| `whodid-random` | 4/4 |
| `whodid-doors` | 72/72 |
| `engine/waiting.test.ts` | 7/7 |
| My roads, `whodid-plans.test.tsx` | 32/32 |
| My pure reader test, `waiting-plans.test.ts` | 15/15 |
| My random run | 1/1 |
| 32 more single files | all pass |
| Real limit by presses, and whole history cleared | both lines "earlier" |

- **Total:** 41 files, 1,158 tests, none failing (`runs/wide4-final.sum`).
- **The 32 other files:** record-rule, pendwho ×3, orderwho, orderplaces, drafts, editlog ×3, histclass, elog-rows, weekrows ×2, undo-wire, unpublish-commit, changelines, inputcount, store, draftsui, planselector, board, reqonerow ×2, changes-kept, al-older, amendretest, dpfixes, pubsweep, msq-fix2-reconcile-across-move, p6c-requestonread, rowids.
- **The random run:** 40 seeds, 827 names checked, 109 switches, 83 copies, 39 deletes down to one, 68 undos, 24 amendments, 24 week reloads; none wrong, none unnamed. Its check shares no code with the reader: a table of who last set each time on each plan, copied on a copy.
- **Undo probe:** after another person signs in, Undo answers "Nothing to undo.", so one person cannot take back a switch another has built on.
- **Speed**, the same measure on both, in jsdom on this PC, not a phone:

| | As it stood | Trial |
|---|---|---|
| One edit | 12 to 17 ms | 13 to 20 ms |
| One switch | 16 to 18 ms | 17 to 24 ms |
| List opens, 200 changes | 1.9 to 3.9 ms | 1.9 to 4.1 ms |
| A switch's record | 279 letters | 159 to 161 letters |
| Whole history of that run | 30,831 letters | 21,845 letters |

The ranges overlap, so I measured no slowdown. The trial's samples were taken before the last six-line change to the putting-in.

**Not run:** type check and build (not allowed, so the trial's types were never compiled), a browser, the whole suite. The random run leaves out Unpublish, deleted people, the limit and clears; those have fixed tests only.

---

## 5. What it cannot know, and what the list says

- **A plan parked since the day went out whose parking record is gone, or a plan with no stamp:** put in, nobody is named for anything it brings: "earlier". Changes made after that are named as usual.
- **A putting-in among cleared lines, or one whose record will not read:** older lines of that day are not followed in time order: "earlier". A day that lost no putting-in reads exactly as today.
- **Who typed what a plan held before the day went out:** never recorded; the first reading names whoever put the plan in.
- **Words that never got a line before the plan was switched:** "earlier".
- **Unpublish orders I did not run:** by trace, the one who put the plan in, or "earlier".
- **The saved order of lines:** which acts fall inside a stretch relies on it, as "since the day went out" already does. A PC clock set back between presses and a reload could misplace a line.

---

## 6. The tests to write first

All three files exist ready in my copy. Strip the `zz-say` import and its `say(…)` lines.

**`src/engine/waiting-plans.test.ts`** (pure, 1.3 s)
- every line that tells of the day, in the order kept; a line taken back, or of another day, is not one
- the acts are those done on that plan, then the putting-in: nothing done on the other
- and on the other plan, come back to in its turn: its own, and nothing of the first
- however often: every stretch the plan was the live day, oldest first
- what the plan brought is the first of the acts and is the newest putting-in's, as new as it; each putting-in gives what it altered itself
- a copy parks and puts nothing in: the acts are the very same before it and after it, with or without a look before
- the copy and its original share what was done up to the copy, and nothing after
- the parking's line gone: only the putting-in and what was done since
- the putting-in a stretch began with, kept but taken back: the stretch is not taken
- the putting-in a stretch began with, gone with all that was older (the history's limit): the stretch is what is left up to its parking
- a putting-in that names no parking: the same
- a putting-in taken back by Undo is not there: the one before it stands
- a hole in the history: with no putting-in past it, only what was done past it
- a stretch that a putting-in opens and a parking closes is its plan's whatever stands before the hole
- a line from before the day went out tells of nothing that waits, and what a putting-in before it brought is not named

**`src/ui/whodid-plans.test.tsx`** (through the app's own doors)
- whoever puts a plan in is named for what stood on it as the day went out; back and in again by another, it is that one
- what was changed on a plan since stays theirs, with its own time, however often anybody looks at another
- the same change made on two plans by two people: on each plan, the one who made it there
- a change put back by hand on one plan is not there, on that plan or after a look
- a line typed again on one plan: the hand that typed it, and still after another's look
- "+ Alt Plan" as the day's first press, twice running, and after the week is left and come back to
- after a look at another plan (the fault of 28 Dec), and from Plan A after B was changed
- a change on the copy does not show on the original, and comes back with the copy
- a change by Saber, copied by Hunter, changed further on the copy by Kestrel
- a copy of a plan that brought something: what it brought keeps the name it had; put in again, it is whoever puts it in
- a rename moves no name
- a parked plan deleted, down to one, then "+ Alt Plan" again: the new plans, which take the old ids, carry their own lines
- three plans and four, made before the day went out and after
- Undo and Redo of a copy, of a change, of a switch: each gives the names of before it and after it
- a switch undone: the plan left stands again with its own names, and the plan gone back to keeps its own
- the week left and come back to, and the history read again from what is saved
- an older version loaded onto a plan: whoever loaded it, and it stays theirs on that plan
- an amendment out and taken back between two switches
- the day taken back and put out again under the same number: a plan parked before that is whoever puts it in
- an amendment taken back with its plan still the live day: what waited waits again under its own hands
- the history's limit reached between: what the lost lines did reads "earlier", never whoever came back to the plan
- the history cleared, then a plan put in: nobody is named for what it brings, nor after a reload
- the record of a putting-in that cannot be read: what was done before it on another plan is never taken for this one's
- a copy leaves the acts that built the day the very same, one for one
- every parking stamps the plan: a ticket of its own, and the issue the day stood at
- a stretch of history cleared that held the putting-in (and a second clear that takes the first one's line)
- a clear on a day that never had a plan put in: the lines kept still name, as they always did
- words typed in the Traffic window and not yet told when the plan is switched: nobody who comes back to that plan is named for them
- a person deleted while their plan is parked: since the day went out, and before
- a posting out that runs by itself while the plan is parked: since the day went out, and before

**`src/ui/whodid-plans-random.test.tsx`**
- three hands switch, copy, delete, rename, undo and publish: whoever is named is who the table says, and nobody is unnamed

**Also**
- The host's `scratch-read/zz-dup.test.tsx`, kept under a lasting name.
- Not written: a browser test of a real reload, and the record rule extended to "a step that changes which plan is live on a day that is out leaves a `park` or `put`".

---

## 7. Size, what else it could break, the argument against

**Size.** Six files, 224 lines added and 78 removed, about 78 of the added being comment. Tests add 582 lines (356 + 139 + 87).

**What else it could break**
- **Types:** never compiled.
- **Imports:** `engine/drafts.ts` now imports `elogTicket` from `engine/editlog.ts`, which imports `publish`. The tests load, but a build may report a circular import; not checked.
- **Whole-entry comparisons:** every plan entry gains `parked`, which changes at each stow. The drafts, draftsui, planselector, amendretest and undo-wire files pass; the whole suite and browser tests were not run.
- **Old preview data:** a line the branch's earlier build kept with the `plan` pair is no longer read, so it counts as a hole and older waiting changes read "earlier". A plan parked by that build has no stamp, so it brings "earlier" once. Both are stored demo data only.
- **Documents to correct with the build:** `data-schema.md` and the table list (one new field on a plan entry, two parts in a line's day record, one field on the clear line), `ui-contracts.md` §The pending list, `file-map.md`, and the plan's part on plans.

**The strongest argument against it.** It replaces one inference with three records that must agree: the stamp on the plan, the link on the line, and the base copied forward. It also leans on the saved order of history lines.
- A lost or unwritten record costs a name ("earlier"), not a wrong one; a line misplaced by a clock set back is the exception named in part 5.
- The link is written by watching the saved book, not the doors, so a new door cannot forget it.
- If independence from line order matters more than size, `trial-flat.patch` is the alternative. It keeps the ids of every line a parked plan carries, about 5,200 letters a switch at 200 changes against 160. It passed only the roads test as it then stood (28 of 28) and the speed measure.

**The simple rule is not the right end.** "Whoever switched or copied last is named for all that waits" is about 15 lines, but it names a person for changes they did not make on every look and every copy. That is this fault made permanent, against D99 and the order's last sentence. If a simpler end is ever wanted, "earlier" for what a plan brings is the honest one.

**One reading to weigh.** As built, a look and back by another person moves the name and time on what the plan held as the day went out, so those lines jump to the top. Changes anybody typed never move. Keeping the first bringer instead is about five lines (a `by` lineId beside `base`, read in `actsOf`); it has the opposite oddity, where a morning peek names the peeker for an afternoon switch by someone else. Not built.

**Any word a person would newly see:** none. The list still says a name or the existing "earlier". After a clear that took a putting-in, older changes on that day read "earlier" where today they name someone, sometimes wrongly.

**What I skipped.** `ui/DraftsModal.tsx` and `ui/interactions.ts` (searched only); most of `changelines.ts`, `pendlist.ts` and `board.ts` outside the parts named; the inside of `handsOf`'s matching; the wider suite. I did open the full rows of D98, D99, D109, D119, D4167, D4585, D4597 and D4721.

**Files** (all in my copy; nothing committed)
- D:/raptor-work/628/pub/d3-fable/trial-linked.patch (the whole change; matches the tested files)
- D:/raptor-work/628/pub/d3-fable/trial-keep-linked/ (the six files)
- D:/raptor-work/628/pub/d3-fable/raptor-port/src/ui/whodid-plans.test.tsx
- D:/raptor-work/628/pub/d3-fable/raptor-port/src/ui/whodid-plans-random.test.tsx
- D:/raptor-work/628/pub/d3-fable/raptor-port/src/engine/waiting-plans.test.ts
- D:/raptor-work/628/pub/d3-fable/raptor-port/src/ui/zz-cap.test.tsx, zz-clear.test.tsx, zz-undo.test.tsx, zz-speed.test.tsx, zz-probe.test.tsx, zz-dup.test.tsx and D:/raptor-work/628/pub/d3-fable/raptor-port/src/test-support/zz-say.ts (probes and their helper; not to keep)
- D:/raptor-work/628/pub/d3-fable/runs/ (outputs: wide4-final.sum, plans31-ON-ORIGINAL.txt, plans-random-ON-ORIGINAL.txt, cap-out-original.txt, cap-out-trial.txt, clear-out-original.txt, clear-out-trial.txt, speed-out-original.txt, speed-out-trial.txt)
- D:/raptor-work/628/pub/d3-fable/trial-flat.patch (the alternative); D:/raptor-work/628/pub/d3-fable/old-first-stamp.patch and old-first-stamp-keep/ are an abandoned first form, not to be used

FINDS (1 to 7 are in the code as it stood at 91b57c5a77; the trial cures each in my copy only):
FIND 1 | TODAY | Saber (142's master admin), then Hunter (142's second admin) ; Edit Sched, a Monday that is out with Plan A and Plan B, B the live day ; Saber types a new start time on a Programme row; Hunter picks Plan A in the plans menu, picks Plan B, presses "+ Alt Plan", opens "1 pending": the line names Hunter | D99: breaks it
FIND 2 | TODAY | Saber, then Hunter ; Edit Sched, Monday ; before the day goes out Saber presses "+ Alt Plan", types a start time on Plan B, picks Plan A, signs and publishes, then types the same start time on Plan A; Hunter picks Plan B: "1 pending" names Saber, whose change was on Plan A, for what Plan B held as the day went out (by the order's first reading it is Hunter)
FIND 3 | TODAY | Saber, then Hunter ; Edit Sched, Monday ; before the day goes out Saber presses "+ Alt Plan", types a start time on Plan B, picks Plan A, signs and publishes; Hunter picks Plan B (the line names Hunter), then presses "+ Alt Plan": the same line now reads "earlier"
FIND 4 | TODAY | Saber, Hunter, then Kestrel (149's admin, given Plan of 142) ; Edit Sched, the same Monday with Plans A and B made before it went out ; Saber presses "+ Alt Plan" and types a time; Hunter picks Plan B, types a time, presses "+ Alt Plan"; Kestrel types a time, picks Plan C, picks Plan A; Saber picks Plan B; Kestrel picks Plan D: what Plan D held as the day went out reads "earlier" where it could say Kestrel (the random run's seed 2 is the same kind)
FIND 5 | TODAY | Saber, then Hunter ; Edit Sched, Monday out with Plans A and B ; Saber picks Plan B and types a start time; Hunter picks Plan A and makes 2,010 more changes there, so the history passes its 2,000 lines, then picks Plan B: "2 pending" names Hunter for Saber's change (run by presses in zz-cap.test.tsx) | D99: breaks it
FIND 6 | TODAY | Saber, Hunter, then an admin ; Edit Sched, Monday out with Plans A and B, then Admin → Data ; Saber picks Plan B and types a start time; Hunter picks Plan A; the admin presses "Clear edit history…" for all of it; Hunter picks Plan B: "2 pending" names Hunter for Saber's change (the test called the clear directly, not the button; that button goes at the database step, D1752, D4182) | D99: breaks it
FIND 7 | NO PRESSES KNOWN | zz test "words typed in the Traffic window…": Hunter types in the Traffic window on Plan B, the day is saved by a direct call and the plan switched before the box is left; Saber then picks Plan B and is named for Hunter's words. I did not check whether a browser allows that order
FIND 8-10 | NOT THE APP | the trial in D:/raptor-work/628/pub/d3-fable: its types were never compiled (no build allowed); its random run leaves out Unpublish, deleted people, the history's limit and clears; words never given a line before a switch read "earlier" on that plan rather than their typist
HIS TO DECIDE: after someone looks at another plan and comes back, should what the plan held as the day went out keep the name and time of whoever first put it in (as built, and as today, it takes the name and time of whoever came back)?