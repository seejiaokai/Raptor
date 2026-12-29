**The Opus designer's report on his design (D4785, D4597), as handed back 29 Dec 26, 20:29. PICKED, to be built.** Its order: `D:/raptor-work/650/pub/design8-opus.md`; its copy: `D:/raptor-work/650/pub/c8-opus`. The host ran `third` (3 of 3), `plan-inputs` (53 of 53) and the type check on it: green.

# Where a row comes in when another plan is picked: his sheets hold, with the writing done at one moment

**Verdict on his design.** Yes: every plan is a whole sheet with its order, a pick pastes it, and nothing is placed at the pick. The code below is that. One thing differs from your reading. What changed of the inputs is written on all the other sheets **together, as the live day is left** (a pick or "+ Alt Plan"), not at each press. I built both and ran both on the same tests; the per-press form fails in five places.

## The per-press trial
It can be put back with `node D:/raptor-work/650/pub/c8-opus/each.mjs on`, then run with `SHEETS=each`. It touched four files: drafts, holderbase, sched-commit, store. It failed 5 of the 21 directed roads I had then, and 3 of 30 random rounds.

| Where it fails | Why | Curable? |
|---|---|---|
| Meeting deleted on B, pick A, pick B, Undo three times: A has the meeting under the line it stood over, and its four names fall | A delete writes no day. The rows are worked out afterwards from the holder base, and the pick has already saved the sheets without the meeting | Not without a second record of every sheet |
| A template put on B: signed Plan A is turned round | The template takes the rows off and lands them again within one press; the sheets take part in both | Yes, by asking the input, not the live rows |
| An older version loaded on B: the same on A | Same | Same |
| Auto sort on a list already in order, then a re-time: "order changed" | Auto sort rewrites the stored order nobody sees, on the live day only | Yes |
| Meeting put back at its issued place: two inputs stand the other way on a plan that lacks a line (B broken, nobody dragged) | "Before the first row that followed it" is another row on each sheet | Only by asking the live day, which is the code below |

- **Where per-press does better:** two meetings dragged on B, then Auto sort. Plan A keeps its own order, nothing waits and nobody is wrongly named. See "His to decide".
- **Undo right after the change** passes in both forms.

**The points you asked about, in the design below**
- **Undo and Redo:** the parked records are untouched until the day is left, so there is nothing to bring back. Undo of a pick restores the day's book, all sheets with it.
- **Doors:** none is hooked; only the live day is read.
  - Pressed: the Inputs window, Accept/Reject, a drop on the row, red box, information only, a person deleted.
  - By reading only: Leave War, a posting that runs, another squadron's.
- **A week not loaded:** a meeting moved out and back, or in, while another week is open passes.
- **An older version loaded:** a deleted input's row goes at the first pick and does not come back (D4783).
- **The four names:** compared one by one on every road.
- **A published day:** a meeting put back stands by its issued neighbours on every plan.
- **Time, 60+ lines and four plans, in the test environment:** a pick takes 63–73 ms (form 3: 72), a reject or accept 56–73 ms (60).
- **A check at the pick is still wise, and is in it:** the pick runs the same function. When the sheets are in step it moves nothing and only copies the inputs' words. It also covers plans saved by older builds.

## 1. The cause
The order was worked out at each pick, between the plan left and the plan coming in. On the road by a plan that lacks a line, what had been settled round that line was forgotten, so the plan first left was turned round to match one nobody had touched. But only the live day is ever changed, so what changed can be settled once, for all plans, as it is left.

## 2. The design
- **Leaving the live day:** if its list changed since it was put in, every parked plan is brought level with it. If not, no row is moved. So A holds by construction.
- **No new saved field.** The plan in use already has a record; it now keeps the list as it was put in. Form 3's designer's claim that a landing mark is needed does not hold.
- **On a plan nobody dragged:** its own lines are the frame. The inputs stand in the live day's order. Each stays where the plan had it, and moves only past a line the live day also has on its other side, or behind an input that stands over it there.
- **A neighbour gone, or moved to another start:** the rest stay. One re-timed away keeps its stored place and has it again when it returns. One taken off and put back stands as on the live day, else as the day went out, else at the foot. One never there comes in the same way.
- **What gives way, first to last:** the side of a line of another start (unseen); the side a line had on the plan or as issued; the side on the live day; the inputs' order. The lines' order never does.
- **A dragged plan** keeps every place. A dragged live day orders nobody else.

## 3. The code
Whole file, ready: `D:/raptor-work/650/pub/c8-opus/drafts.final.ts` (the same as `raptor-port/src/engine/drafts.ts` there). A typecheck of the app was clean before the last small edit (the `picked` argument and `listAsPutIn`'s filter); not run again.

**In `engine/drafts.ts`, replace everything from "AN INPUT'S ROW GOES BY THE INPUT" up to "THE DAY A LOAD ONTO THE WORKING COPY WILL LEAVE" with:**

```ts
/* AN INPUT'S ROW GOES BY THE INPUT, NEVER BY THE PLAN (owner, D4781, D4783, 29 Dec 26). Whether a meeting or any other input is on the
   programme is the input's own, one answer for the whole day; a plan is its scheduler's own rows, boxes and lines. So every plan takes the
   live day's answer: out of it goes every row of an input that is deleted, rejected, under Unavailable or no longer on this day (`on`: the
   inputs that have a row on the day as it stands), and into it comes the row, as it stands on the live day and under the same id, of every
   input on the programme that the plan has no row for. Before this, a plan parked while a meeting was on brought it back after it was
   rejected or deleted, and one parked before it was filed took it off a published day. A read-only input (quarantine.ts) stays as the live
   day has it, whatever its filing says. A LOAD is not this: an older version brings back what it had (D363, D98).

   EVERY PLAN IS A WHOLE SHEET, THE ORDER OF ITS ROWS WITH IT, AND A PICK PUTS THE SHEET DOWN AS IT STANDS (the owner's design, 29 Dec 26, after
   three mends that worked the order out at the pick). The Ground Programme is drawn by start time and rows of one start, or of none, keep
   their stored order (order.ts groundOrder), so that order is what can come out wrong between plans. Asked at a pick of the two plans in
   hand alone, it had no answer that lasted: on the road by a plan that has not a line, what stood where round that line was forgotten, and
   the plan first left was turned round to match one that nobody had touched.
   WHAT CHANGED OF THE INPUTS IS WRITTEN ON EVERY OTHER SHEET AT ONE MOMENT: AS THE LIVE DAY IS LEFT (levelPlans), all of them together, from
   the live day as it then stands. Not at each press: most presses that change an input write no day at all (the rows are worked out after
   them, state/holderbase.ts), an Undo of one would have to find its way back onto every sheet, and a template or an older version takes
   rows off the live day and lands them again within one press. Till the day is left nobody has the other sheets but the look, which works
   out the very same (dayFromPlan). So a plan left and come back to, by any road, is the very day it was, and nothing is asked again until
   somebody changes something. */
const inputRows = (d: any): Map<string, any> => {
  const on = new Map<string, any>()
  for (const g of ((d && d.ground) || [])) {
    if (!g || !g.src || on.has(String(g.src))) continue
    const r = inputOf(g.src)
    if (r && (inputProtected(r) || (!g.kept && r.acc !== 'r' && standingRow(g, r, d.dt)))) on.set(String(g.src), g)
  }
  return on
}
const inputOf = (id: any): any => (INPUTS as any[]).find((i: any) => i && String(i.iid || '') === String(id))
/* a row by its input, else by its own id; its start, none last; its place in a list, -1 not there */
const nameOf = (g: any): string => (g.src ? 's' + g.src : g.rid ? 'r' + g.rid : '')
const startOf = (g: any): number => parseHM(g.str) ?? Infinity
const placeIn = (list: any[], g: any): number => (nameOf(g) ? list.findIndex((x: any) => nameOf(x) === nameOf(g)) : -1)
/* IS THE LIVE DAY'S LIST AS IT WAS PUT IN: the same rows, starts and order? Then the parked plans are level with it already. (The record
   kept of the plan in use holds the list as it was put in: draftSelect and draftDup write it, and nothing changes it till the plan is left.
   A row whose input is off the day is not asked: an older version loaded can hold one, and so can that record.) */
function listAsPutIn(di: number): boolean {
  const cur = dayDrafts(di).find((x: any) => x.id === curDraftId(di)), live = DAYS[di]
  if (!live || !cur || !cur.d) return false
  const on = inputRows(live), list = (d: any) => JSON.stringify([!!d.gman, (d.ground || []).filter((g: any) => !g.src || on.has(String(g.src))).map((g: any) => [nameOf(g), startOf(g)])])
  return list(cur.d) === list(live)
}
/** A plan's Ground Programme level with the live day: the inputs' rows the live day's, word for word; the plan's own rows its own, in
 *  their own order. `level`: the live list is as it was put in, so every row stands where it stands. */
function levelGround(di: number, plan: any, level: boolean): any[] {
  const live = DAYS[di], on = inputRows(live), had = new Set<string>(), rows: any[] = []
  for (const g of ((plan && plan.ground) || [])) {
    const id = g.src && String(g.src)
    if (!id) rows.push(g)
    else if (on.has(id) && !had.has(id)) { had.add(id); rows.push(clone(on.get(id))) }
  }
  const came = [...on.values()].filter((g: any) => !had.has(String(g.src)))
  if (level && !came.length) return rows
  return plan.gman ? besideRows(rows, live, came) : amongLines(di, rows, came)
}
/* A LIST SOMEBODY DRAGGED: the plan's places stand, every one, for a hand gave them; only an input the plan has no row for comes in, under
   the nearest row over it on the live day as drawn that the plan has too, else over the nearest one under it. */
function besideRows(rows: any[], live: any, came: any[]): any[] {
  const day: any[] = groundOrder(live.ground, live.gman).map((x: any) => x.row)
  for (const [i, g] of day.entries()) {
    if (!came.includes(g)) continue
    const near = (list: any[]) => list.map((x: any) => placeIn(rows, x)).find((n: number) => n >= 0)
    const up = near(day.slice(0, i).reverse()), down = near(day.slice(i + 1))
    rows.splice(up !== undefined ? up + 1 : down ?? rows.length, 0, clone(g))
  }
  return rows
}
/* A LIST DRAWN BY ITS STARTS. The plan's own lines are the frame: none is moved, added or dropped. The inputs stand among them in the live
   day's order; and each stands where the plan had it, moved only as far as the live day makes it:
   - past a line the live day has too, of the same start, and has on its other side;
   - behind an input of its start that stands over it on the live day.
   So a line keeps its neighbours, whatever goes and comes back: an input re-timed away keeps its stored place, unseen, and has it again when
   it comes back. An input the plan has no row for comes in where the live day has it among the lines both have; by any other line where the
   day that went out had it (a meeting taken off and put back is back where it was: slots.ts acceptInput), else at the foot, as a filing
   lands; and always between the inputs it stands between.
   WHAT GIVES WAY where not all can be had, first to last: the side of a line of another start, which nobody sees; the side a line of its
   own start had on the plan, or on the day that went out; the side one has on the live day; the inputs' order; the lines' order never.
   A live list somebody DRAGGED orders nobody else's: it is asked only of an input that comes in. */
function amongLines(di: number, rows: any[], came: any[]): any[] {
  const live = DAYS[di], day: any[] = live.ground || [], lines = rows.filter((g: any) => !g.src), isNew = (g: any) => came.includes(g)
  const ver = dayApproved(di) ? dayCurVer(di) : null, snap: any = ver != null ? daySnapOf(di, ver) : null, issued: any[] = (snap && snap.d && snap.d.ground) || []
  /* the inputs in their one order: the live day's; under a dragged one the plan's, each that comes in next to the one of its start it stands next to there */
  let inputs = [...inputRows(live).values()]
  if (live.gman) {
    const its = rows.filter((g: any) => g.src)
    for (const g of came) {
      const same = inputs.filter((x: any) => startOf(x) === startOf(g)), i = same.indexOf(g)
      its.splice(i ? placeIn(its, same[i - 1]) + 1 : same.map((x: any) => placeIn(its, x)).find((n: number) => n >= 0) ?? its.length, 0, g)
    }
    inputs = its
  }
  /* on which side of each line an input is asked to stand, and how much that weighs: more than 0 over it, less than 0 under it */
  const side = (list: any[], g: any, q: any, alike: boolean): number => {
    const a = placeIn(list, g), b = placeIn(list, q)
    return a < 0 || b < 0 || (alike && startOf(list[a]) !== startOf(list[b])) ? 0 : a < b ? 1 : -1
  }
  const W = lines.length + 1
  const asks = (g: any): number[] => lines.map((q: any) => {
    const seen = startOf(q) === startOf(g), now = live.gman && !isNew(g) ? 0 : side(day, g, q, seen)
    return now ? now * (seen ? W ** 3 : W) : isNew(g) ? (seen ? side(issued, g, q, true) * W ** 2 : 0) : side(rows, g, q, false) * (seen ? W ** 2 : 1)
  })
  /* how many lines stand over each input: where the least that is asked is crossed, and of places as good the lowest */
  const at = new Map<any, number>()
  const put = (g: any): void => {
    const i = inputs.indexOf(g), its = (list: any[]) => list.filter((x: any) => at.has(x) && startOf(x) === startOf(g)).map((x: any) => at.get(x)!), a = asks(g)
    let best = 0, least = Infinity
    for (let n = Math.max(0, ...its(inputs.slice(0, i))); n <= Math.min(lines.length, ...its(inputs.slice(i + 1))); n++) {
      const crossed = a.reduce((sum, x, j) => sum + Math.max(j < n ? x : -x, 0), 0)
      if (crossed <= least) { best = n; least = crossed }
    }
    at.set(g, best)
  }
  for (const g of inputs) if (!isNew(g)) put(g)
  for (const g of inputs) if (isNew(g)) put(g)
  return [...lines, null].flatMap((q: any, n) => [...inputs.filter((g: any) => at.get(g) === n).map(clone), ...(q ? [q] : [])])
}
/* THE LIVE DAY IS LEFT: every plan parked is brought level with it, and it is parked itself. One body for the switch and the copy, the two
   places where a plan is parked. */
function levelPlans(di: number, cur: any, picked?: any): void {
  const level = listAsPutIn(di)
  for (const p of dayDrafts(di)) if (p !== cur && p !== picked && p.d) p.d = { ...p.d, ground: levelGround(di, p.d, level) }
  if (cur) Object.assign(cur, { d: clone(DAYS[di]), ...signSnap(di), parked: parkedNow(di) })
}
/* THE DAY A PLAN MAKES ONCE IT IS PICKED — the one body for the pick (draftSelect) and for the look at it (ui/html.ts withDaySnap), so the
   look shows the day the pick leaves. Pure: the plan's own record and the live day are read, never changed. `left`: the rows whose input
   now stands on another day, for the switch's sentence (D175); a rejected, deleted or Unavailable one is off every plan and is not told
   of, and nor is one the live day has. */
export function dayFromPlan(di: any, planDay: any): { day: any; left: typeof ROWSLEFT } {
  const live = DAYS[+di], on = inputRows(live), day = liveDay(planDay)
  const moved = rowsLeftOut(+di, day).filter(x => { const r = inputOf(x.id); return !on.has(x.id) && r && r.acc !== 'r' && r.acc !== 'u' })
  const left = [...moved.map(leftWords), ...deletedLeft(+di, day)]
  day.ground = levelGround(+di, day, listAsPutIn(+di))
  day.today = !!(live && live.today)
  return { day, left }
}
```

**In `draftDup`**, the later-copy line `if (cur) { cur.d = clone(DAYS[di]); const s = signSnap(di); … }` becomes:
```ts
  levelPlans(di, cur)
```

**In `draftSelect`**, `if (cur) { ensureRowIds(DAYS); cur.d = … }` becomes `if (cur) ensureRowIds(DAYS)`. The part after it, down to `if (dayApproved(di)) {`, becomes:
```ts
  /* the inputs' rows as the live day has them (levelGround, above), and a row whose request has since been put on another day left out and
     named by the caller's message (D175). So the pick changes no input's filing, and there is none to reconcile, as a load and a
     template must (slots.ts reconcileDayFiling). Then the day left is parked as it was left (a plan is what you leave it as;
     reqonerow.test.tsx pins it) and the others brought level with it. The record of the plan picked keeps its list as it is put in
     (listAsPutIn) and, till the plan is left, the rows it had of inputs that are off the day (the same test) */
  const { day, left } = dayFromPlan(di, t.d)
  levelPlans(di, cur, t)
  ROWSLEFT = left
  DAYS[di] = day
  t.d = { ...t.d, ground: clone([...day.ground, ...(t.d.ground || []).filter((g: any) => g.src && placeIn(day.ground, g) < 0)]) }
```
Also:
- In the comment over `leaveOut`, "inputsAsLive" becomes "levelGround".
- `docs/ui-contracts.md` (about line 5651) and `docs/engine-rules.md` (about line 4396) describe the old way and need correcting.

## 4. What I ran, on the final code unless said
- **Your tests:**
  - `third` 3/3, `place` 3/3.
  - `around` 4/5; the red one is the filed fault, left red.
  - `plan-inputs` 53/53, `drafts.test` 54/54.
- **The random test as you gave it:** seeds 1–60 green.
- **The random test made harder:** `raptor-port/src/ui/plan-place-random.test.tsx` in my copy.
  - Added: roads of any length over all plans, each of the four names, the marks, dragged lists, plans compared with each other, "nobody moved it" on a published day, a change with its Undo and Redo, a version loaded, an amendment taken back, another week, a template, a plan deleted.
  - **180 rounds of 40 presses, all green:** 5,914 picks (3,600 on a published day), 787 roads, 309 Undo-and-Redo pairs, 198 loads, 45 taken back, 6,677 comparisons between two parked plans with none apart.
  - In those 180 rounds this file cleared the record rule's findings instead of failing on them. I took that out: seeds 1–12 are green with the rule on, seed 176 is red by that rule (FIND 4).
  - On form 3's code it goes red in 2 of 24 rounds; one is its own fault on a road over three plans (seed 17).
- **Directed roads:** `src/zz-reader/sheets.test.tsx`, 32/32. Form 3 fails 2 of them. With the "list as put in" test switched off, one goes red, so that test is needed.
- **21 more files round plans, naming, Undo and saving:** all green, one at a time.
- **What the tests found on the way:** my first form tidied the stored order as a plan was parked. I dropped it on my own reasoning (a meeting re-timed away and back would lose its place) before a test had shown it. `reqonerow` caught one line, mended without touching that test.

**Not to carry over:** `plan-place-random-given.test.tsx` (your version, kept to run), `zz-reader/undo-live.test.tsx` (a probe, red on purpose).

## 5. Where it breaks next, and what it does not answer
- **Three plans that contradict one another** (one line each on two plans, both on the third, a meeting accepted again): two parked plans can then differ on a line. Every road still leaves each plan as it was; pressed.
- **A meeting accepted again that passes no line the plans share** leaves no trace on the live list, so the other plans keep it in place. I judge that right.
- **The rarer case is not cured.** Hunter drags two meetings and presses Auto sort; Saber picks A. The order comes along, as your B asks, and the list still names Saber. That is `waiting.ts orderHand`: an order between two inputs should be looked for in the whole day's acts, not the plan's.
- **One sentence is said less often:** "Review is left out because it is on Thursday's programme" now comes at the first pick after the move, not again at each other plan's.

**Not checked:** no browser, build or whole suite; Leave War, a posting and another squadron's inputs only by reading; an Unavailable input only through `plan-inputs`; no typecheck after the last small edit.

FIND 1 | TODAY | Hunter, then Saber (142's admins) ; Edit Schedule, a published Friday with two meetings at 09:00 and Plans A and B ; Hunter on B drags one meeting past the other, presses Auto sort; Saber picks Plan A: "Order changed" names Saber | D4780: breaks it
FIND 2 | TODAY | Saber ; Inputs, then Edit Schedule, a published Friday ; deletes a meeting, types a start time on the Common Programme, Undo twice: the meeting stays off, "1 pending" (filed already: [UNDO-DAY-ROW-LOST]; not published, it comes back below the line it stood over) | D98: breaks it
FIND 3 | TODAY | Saber ; Edit Schedule, a published Friday ; files a meeting for two, publishes, deletes it, loads the Original: its two names stand the other way round and the count does not say so (the red test in `around`, filed already)
FIND 4 | NO PRESSES KNOWN | random seed 176, the same on form 3's code: on a published day Hunter files Safety, Saber rejects it, Undo, Redo; the record rule says a step has no line that names its maker. Not looked into, nor what the list shows
HIS TO DECIDE: two meetings of one time put in another order by hand on Plan B and then Auto-sorted: does Plan A keep its own order (his sheet, to the letter) or take B's (as built, and as B of the order asks)?
