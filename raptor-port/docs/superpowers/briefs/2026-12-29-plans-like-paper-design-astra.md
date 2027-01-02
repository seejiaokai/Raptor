**The Astra designer's report, blind to his idea and to the Opus (D4597), 29 Dec 26, 20:02. Not picked; its two hard cases and its random test are taken.** Its copy: `D:/raptor-work/650/pub/c8-astra`.

# Settle the places when the edited plan is parked

**I recommend this design. It needs no new saved mark.** The original three-plan failure is fixed in the trial, including the return to the published plan. The strengthened tests passed 42 random rounds and 13 focused cases.

[Complete trial code and tests, ready to apply](D:/raptor-work/650/pub/c8-astra/plan-placement.patch) · [Trial implementation](D:/raptor-work/650/pub/c8-astra/raptor-port/src/engine/drafts.ts#L147) · [Strengthened random test](D:/raptor-work/650/pub/c8-astra/raptor-port/src/ui/plan-place-random.test.tsx)

## 1. The cause in three sentences

The place of a meeting amongst the scheduler's own lines belongs to the meeting **and the plan together**. Each of the three previous designs tried to recover that place from the two plans involved in the latest pick, by which time a third plan could have lost the evidence needed to recover it. A pick could consequently become evidence of an edit nobody made, and the next pick could carry that mistake back into the very plan that went out.

## 2. The design

### Keep the evidence while it is available

The app already keeps two useful copies of the selected plan. One is the plan as it stood when somebody entered it. The other is the working day, with everything that person has done since.

Use those two copies to tell whether the arrangement has changed.

When leaving an edited plan, **settle the places for every plan of that day together**, using the same working day as evidence. Do this before replacing the working day. A further pick, without an intervening edit, simply uses those settled places.

A look performs the same calculation without saving anything.

In the reported example, the result is as follows.

| Step | A | B | C |
|---|---|---|---|
| Before the meeting is rejected | Meeting | Meeting, line | Meeting, line |
| B accepts it again | Meeting | Line, meeting | Meeting, line |
| B is parked | Meeting | Line, meeting | **Line, meeting** |
| Pick A, then C, then B | Meeting | Line, meeting | Line, meeting |

C learns the correct relationship while B can still supply it. A never has to guess where a missing line stood.

### What owns what

- **The input owns** whether its row stands, its words, times, people and marks.
- **The plan owns** its scheduler's lines, their order, and any order explicitly held by dragging.
- **The time-sorted plans share** the order of meetings of one start, including meetings without a start.
- **The relationship between a meeting and a particular typed line** is remembered by the plans that have that line.

The saved order of the rows already holds that last piece of information.

### What gives way

| Circumstance | Rule |
|---|---|
| Both surrounding meetings still stand | Keep the typed line between them, provided the meetings have retained their order. |
| One meeting goes | Keep the relationship with the survivor. The missing meeting imposes no constraint. |
| A meeting changes start | Its new time determines where it is drawn. At a tie, use the relationships known at that start. |
| A meeting comes back after a plan was parked without it | Treat it as a fresh arrival on the automatic lists. If it went out previously, use its issued neighbours wherever possible. |
| A meeting was never there | Fit it amongst the known neighbours. Without any evidence, put it at the end of its group. |
| The live plan lacks a line shared by two other plans | The first time-sorted plan holding that line at that start supplies the missing relationship. |
| Somebody dragged a list | Keep every surviving pair on that list in its hand-set order. Fit new meetings beside surviving neighbours. |
| Somebody presses Auto sort | Resume sharing the order of meetings of one start. |
| Two plans have deliberately reversed their own lines | Preserve each plan's own lines. Preserve the order of meetings. Where the two requirements leave no possible place satisfying every relationship, the meeting goes below the last line that must precede it. |

The last two choices, and the use of the first eligible plan to settle a previously unseen tie, are my design decisions. They have not been separately ruled on.

**The priority is A, B and C together.** D holds within those limits. E continues to use the ordinary comparison against the published day. No change is hidden from that comparison to make the count pass.

### Why there is no landing mark

I checked the information already carried by a row.

Its hidden identity can survive rejection and acceptance. Its record of input content can be identical before and after the return. The plan's parking record identifies the parking and the issue, and the history does not provide a complete permanent account of every landing.

None reliably tells us when the row last landed.

But the working day already shows the **consequence** of the landing. That consequence is what matters. Saving the resulting places before losing sight of the day removes the need to reconstruct its history.

The cost is extra work at a switch or a further copy. The app examines the other plans and updates affected parked arrangements. There is no new saved field, conversion of old records, change to ordinary drawing, or change to the comparison or signature rules.

### Why the road no longer matters

After the first departure, every plan has its own settled arrangement. Entering one of them and leaving it without editing produces the same arrangement it had on entry.

Consequently another such pick supplies no new reason to move anything. The same reasoning applies again at every subsequent pick, however many other plans intervene.

That is the property missing from all three earlier designs.

## 3. Exact trial code

The [complete patch](D:/raptor-work/650/pub/c8-astra/plan-placement.patch) includes the implementation and the entire strengthened test, with comments. I checked that the patch matches the trial files.

Below are the whole replacement functions and their helpers, with explanatory comments omitted for space. Keep the existing imports, `inputRows` and `inputOf`. Replace `inputsAsLive`, `besideLive`, `landAsLive` and the existing `dayFromPlan` with this block.

```ts
type Ground = any[]
type OnDay = Map<string, any>

const startOf = (g: any) => parseHM(g.str) ?? null
const placeKey = (g: any) => g.src ? 's' + g.src : 'r' + g.rid
const present = (g: any, on: OnDay) =>
  !g.src || on.has(String(g.src))

function sameLayout(a: any, b: any, on: OnDay): boolean {
  const rows = (d: any) =>
    (d.ground || []).filter((g: any) => present(g, on))
  const x = rows(a), y = rows(b)
  return !!a.gman === !!b.gman &&
    x.length === y.length &&
    x.every((g: any, i: number) =>
      placeKey(g) === placeKey(y[i]) &&
      startOf(g) === startOf(y[i]))
}

function byHand(rows: Ground, source: Ground, on: OnDay): Ground {
  const result = rows.slice()
  const at = (g: any) =>
    result.findIndex(x => placeKey(x) === placeKey(g))
  let last = -1

  for (const [i, g] of source.entries()) {
    const j = at(g)
    if (j >= 0) { last = j; continue }
    if (!g.src || !on.has(String(g.src))) continue

    let next = -1
    if (last < 0)
      for (let k = i + 1; k < source.length && next < 0; k++)
        next = at(source[k])

    last = last >= 0
      ? last + 1
      : next < 0 ? result.length : next
    result.splice(last, 0, g)
  }
  return result
}

type Starts = Map<number | null, Ground>

function byTime(
  rows: Ground,
  groups: Starts,
  on: OnDay,
  issued: Map<string, number>
): Ground {
  const old = new Map(rows.map((g, i) => [placeKey(g), i]))

  const arrival = (g: any) => {
    const at = issued.get(g.rid)
    if (at == null) return rows.length
    const next = rows.findIndex(r =>
      present(r, on) && (issued.get(r.rid) ?? -1) > at)
    return next < 0 ? rows.length : next
  }

  const slots: Ground[] =
    Array.from({ length: rows.length + 1 }, () => [])

  for (const [t, group] of groups) {
    const bounds = group.map(g => {
      const j = old.get(placeKey(g))
      return !g.src && g.rid && j != null &&
        startOf(rows[j]) === t ? j : -1
    })

    const below: number[] = []
    let end = rows.length

    for (let i = group.length - 1; i >= 0; i--) {
      below[i] = end
      if (bounds[i] >= 0) end = Math.min(end, bounds[i])
    }

    const places: { row: any; gap: number }[] = []
    let floor = 0

    for (const [i, g] of group.entries()) {
      if (!g.src) {
        floor = Math.max(floor, bounds[i] + 1)
        continue
      }

      const j = old.get(placeKey(g))
      const gap = Math.max(
        floor,
        Math.min(j ?? arrival(g), below[i])
      )
      places.push({ row: g, gap })
      if (j != null) floor = gap
    }

    let next = rows.length
    for (let i = places.length - 1; i >= 0; i--)
      next = places[i].gap = Math.min(next, places[i].gap)

    for (const p of places) slots[p.gap].push(p.row)
  }

  const result: Ground = []
  for (const [i, g] of rows.entries()) {
    result.push(...slots[i])
    if (!g.src) result.push(g)
  }
  return result.concat(slots[rows.length])
}

function addBounds(groups: Starts, rows: Ground): void {
  const next = new Map<number | null, any>()

  for (let i = rows.length - 1; i >= 0; i--) {
    const g = rows[i], t = startOf(g), group = groups.get(t)
    if (!group) continue
    if (g.src) { next.set(t, g); continue }

    if (!g.rid || group.some(x => !x.src && x.rid === g.rid))
      continue

    const at = next.has(t)
      ? group.indexOf(next.get(t))
      : group.length
    group.splice(at, 0, g)
  }
}

function placements(di: number, live: any, on: OnDay) {
  const list = dayDrafts(di)
  const cur = list.find(p => p.id === curDraftId(di))

  const drawn = groundOrder(live.ground, live.gman)
    .map(x => x.row)
    .filter(g => !g.src || on.get(String(g.src)) === g)

  const ver = dayApproved(di) ? dayCurVer(di) : null
  const sent: Ground = ver == null
    ? []
    : daySnapOf(di, ver)?.d?.ground || []

  const issued = new Map<string, number>(
    sent.map((g, i) => [g.rid, i])
  )

  const arriving = new Set<string>()

  for (const p of list) {
    const ids = new Set(
      (p.d.ground || []).map((g: any) => String(g.src))
    )
    for (const id of on.keys())
      if (!ids.has(id)) arriving.add(id)
  }

  const changed = !cur ||
    !sameLayout(cur.d, live, on) ||
    arriving.size > 0

  const holds = (g: any) =>
    !g.src ||
    (on.has(String(g.src)) && !arriving.has(String(g.src)))

  const first = live.gman &&
    list.find(p => p !== cur && !p.d.gman)

  const automatic = first
    ? byHand(
        (first.d.ground || []).filter(holds),
        drawn,
        on
      ).map(g => g.src ? on.get(String(g.src)) : g)
    : drawn

  const groups: Starts = new Map()

  for (const g of automatic) {
    const t = startOf(g)
    if (!groups.has(t)) groups.set(t, [])
    groups.get(t)!.push(g)
  }

  if (changed && list.length > 2)
    for (const p of list)
      if (p !== cur && p !== first && !p.d.gman) {
        addBounds(
          groups,
          byTime(
            (p.d.ground || []).filter(holds),
            groups,
            on,
            issued
          )
        )
      }

  return (d: any, parking: boolean): Ground => {
    const rows: Ground = d.ground || []

    const have = new Set(
      rows.filter(g => g.src && on.has(String(g.src)))
        .map(g => String(g.src))
    )

    const placed = !changed && have.size === on.size
      ? rows
      : d.gman
        ? byHand(rows, drawn, on)
        : byTime(rows.filter(holds), groups, on, issued)

    const result: Ground = []
    const seen = new Set<string>()

    for (const g of placed) {
      if (!g.src) { result.push(g); continue }

      const id = String(g.src), now = on.get(id)

      if (!now) {
        if (parking && d.gman) result.push(g)
        continue
      }

      if (!seen.has(id)) result.push(clone(now))
      seen.add(id)
    }

    if (parking && !d.gman)
      for (const g of rows)
        if (g.src && !on.has(String(g.src))) {
          const r = inputOf(g.src)
          if (r && r.acc !== 'r' && r.acc !== 'u')
            result.push(g)
        }

    return result
  }
}

function parkPlaces(di: number): void {
  const live = DAYS[di]
  const place = placements(di, live, inputRows(live))

  for (const p of dayDrafts(di))
    if (p.id !== curDraftId(di)) {
      const rows: Ground = p.d.ground || []
      const next = place(p.d, true)

      if (
        next.length !== rows.length ||
        next.some((g, i) =>
          placeKey(g) !== placeKey(rows[i]) ||
          startOf(g) !== startOf(rows[i]))
      ) p.d.ground = next
    }
}

export function dayFromPlan(
  di: any,
  planDay: any
): { day: any; left: typeof ROWSLEFT } {
  const live = DAYS[+di]
  const stay = inputRows(live)
  const day = liveDay(planDay)

  const moved = rowsLeftOut(+di, day).filter(x => {
    const r = inputOf(x.id)
    return !stay.has(x.id) && r &&
      r.acc !== 'r' && r.acc !== 'u'
  })

  const left = [...moved.map(leftWords), ...deletedLeft(+di, day)]
  day.ground = placements(+di, live, stay)(day, false)
  day.today = !!(live && live.today)

  return { day, left }
}
```

The two places that park the working day must both use the new rule. Their whole functions follow.

```ts
export function draftDup(di: any) {
  di = +di
  if (!DAYS[di]) return null
  if (protectedWeek()) return null

  SCHED.drafts = SCHED.drafts || {}
  SCHED.curDraft = SCHED.curDraft || {}
  const list = SCHED.drafts[di] = SCHED.drafts[di] || []

  ensureRowIds(DAYS)

  if (!list.length) {
    const a = {
      id: newId(list),
      name: nextName(list),
      d: clone(DAYS[di]),
      ...signSnap(di),
      parked: parkedNow(di)
    }
    list.push(a)

    const t = {
      id: newId(list),
      name: nextName(list),
      d: clone(DAYS[di]),
      ...signSnap(di)
    }
    list.push(t)

    SCHED.curDraft[di] = t.id
    restampRev(a.signBind, '', a.id)
    restampRev(t.signBind, '', t.id)
    restampRev((SCHED.signBind || {})[di], '', t.id)
    return t
  }

  const cur = list.find(
    (x: any) => x.id === SCHED.curDraft[di]
  )

  parkPlaces(di)

  if (cur) {
    cur.d = clone(DAYS[di])
    const s = signSnap(di)
    cur.sign = s.sign
    cur.signBind = s.signBind
    cur.parked = parkedNow(di)
  }

  const t = {
    id: newId(list),
    name: nextName(list),
    d: clone(DAYS[di]),
    ...signSnap(di)
  }

  list.push(t)
  SCHED.curDraft[di] = t.id

  const from = cur ? cur.id : ''
  restampRev(t.signBind, from, t.id)
  restampRev((SCHED.signBind || {})[di], from, t.id)
  return t
}

export function draftSelect(di: any, id: any) {
  di = +di
  ROWSLEFT = []

  if (!DAYS[di]) return false
  if (protectedWeek()) return false

  const list = dayDrafts(di)
  const t = list.find((x: any) => x.id === id)
  if (!t) return false

  const curId = curDraftId(di)
  if (id === curId) return false

  const cur = list.find((x: any) => x.id === curId)
  if (cur) ensureRowIds(DAYS)

  const { day, left } = dayFromPlan(di, t.d)

  parkPlaces(di)

  if (cur) {
    cur.d = clone(DAYS[di])
    const s = signSnap(di)
    cur.sign = s.sign
    cur.signBind = s.signBind
    cur.parked = parkedNow(di)
  }

  ROWSLEFT = left
  DAYS[di] = day

  if (dayApproved(di)) {
    rebaseDayPending(di)
  } else {
    Object.keys(SCHED.pending).forEach((k: any) => {
      if (keyDay(k) === di) delete SCHED.pending[k]
    })

    Object.keys(SCHED.added || {}).forEach((k: any) => {
      if (keyDay(k) === di) delete SCHED.added[k]
    })
  }

  SCHED.sign = SCHED.sign || {}
  SCHED.sign[di] = clone(
    t.sign || { cur: '', sked: '', plan: '', appr: '' }
  )

  SCHED.signBind = SCHED.signBind || {}
  SCHED.signBind[di] = clone(t.signBind || {})

  SCHED.curDraft = SCHED.curDraft || {}
  SCHED.curDraft[di] = id
  return true
}
```

There is one deliberate detail concerning meetings moved to another day. The parked record can retain the old row so the existing message can tell the scheduler where it went. That row is never installed on the wrong day and reserves no place on a time-sorted list.

## 4. What I ran

All unit files were run individually.

| Check | Final result |
|---|---:|
| `src/ui/plan-inputs.test.tsx` | 53/53 |
| `src/engine/drafts.test.ts` | 54/54 |
| `src/zz-reader/place.test.tsx` | 3/3 |
| `src/zz-reader/third.test.tsx` | 3/3 |
| `src/zz-reader/around.test.tsx` | 4/5 |
| `src/ui/reqonerow.test.tsx` | 20/20 |
| Strengthened random test | 42/42 rounds |
| Additional focused cases in that test | 13/13 |
| Type check without producing a build | Passed |
| Patch consistency and whitespace checks | Passed |

The one failure is **“a restored row carries the issued sequence of names or says it changed”**. It expected two changes and received one. It failed before the trial and still fails, as requested.

### The harder random test

[Whole test and all its controls](D:/raptor-work/650/pub/c8-astra/raptor-port/src/ui/plan-place-random.test.tsx)

I ran seeds 1–42, each with 34 randomly selected steps. That makes **1,428 random steps**, in addition to the individual presses inside those steps and the extra journeys between plans.

For seeds 1–12, I also took a trip through every available plan after each random step. The remaining 30 rounds retained the checks after each step, including indirect journeys when the return action was selected.

The test exercises filing, changing times, all-day meetings, rejecting, accepting, deleting, moving away and back, typing and deleting lines, dragging, Auto sort, copying, picking, signing, publishing, issuing amendments, Undo and Redo.

The focused cases add deliberate journeys through two, three and four plans, every permutation of the other plans in the principal failure, loading the Original and an amendment, taking the amendment back, and opening another week.

The stronger checks cover the following.

- **A.** Record every plan's expected arrangement before starting the journey. Check it again after each hop, including the way home. Compare the count, waiting entries and all four signatures.
- **B.** Compare the order of meetings of one start across the automatic plans.
- **C.** Compare the scheduler's own rows word for word, in order.
- **D.** Check surviving relationships, including the pairs on a dragged list.
- **E.** Independently examine reversed pairs against the published day, allowing changes explained by time. Check that the waiting list contains exactly the appropriate number of order changes.
- **F.** Compare the actual preview with the actual pick. Repeat the calculation and check that looking has changed neither the working day nor the parked records.

The checks include the red box, cancellation, cancellation reason and information-only mark. The signed journeys use four different names, so a swap between signature boxes is detectable.

### What failed along the way

**First, the strengthened test caught form 3 before I changed the implementation.** Four of the new journeys failed across three and four plans. It could already see that C's preview had changed merely because A had been picked.

The supplied third-plan test also reproduced the original failure.

**Second, I found a return split over two plans.** B rejects the meeting, A is picked, and A accepts it again. One parked plan had forgotten the meeting, while another still remembered its old position. The first trial could give them different answers. That led to treating an absence that crossed a parking consistently, and using the issued neighbours when available.

**Third, I found a new tie that nobody could see before it happened.** B and C both had a 09:00 line and a 10:00 meeting. Auto sort had left different stored arrangements, although the displayed order was identical. A lacked the line. When the meeting was changed to 09:00 on A, my first trial allowed B and C to disagree.

That case failed independently of the original one. It is why the final design also gathers the relationships known to the other automatic plans before settling their places.

All three cases now pass.

## 5. Where it will break next

### Hunter, Saber and Auto sort

**The trial does not cure the wrong name.** I reproduced it.

Hunter reverses two meetings of one start and presses Auto sort. The waiting entry names Hunter. Saber picks A, the order follows, the count remains one, and the waiting entry names Saber.

The order calculation and the calculation of whose change it was are separate. The latter follows the selected plan's history and sees the pick that brought in the arrangement.

My recommendation is to carry the authorship of a shared automatic order across plans when the same reversal survives. A genuinely hand-ordered plan must retain its own authorship. Simply taking the last person who dragged any plan would introduce another wrong name.

I left that work separate.

### The next difficult arrangement

The case I would attack next is two plans with the same two typed lines deliberately reversed, a meeting between them, and a third plan missing one of the lines.

There may be no arrangement satisfying every remembered relationship. The trial resolves that conflict deterministically by preserving the typed order and the meeting order. Whether the chosen remaining gap is the best one for the scheduler is still a judgement.

### A limit on the promise of returning unchanged

There is an existing exception to A. Loading an older version can bring back the row of a meeting that has since been deleted. An existing test explicitly requires that row to disappear on picking another plan and stay gone when returning.

I preserved that behaviour. My return guarantee applies to the scheduler's own lines and meetings that still stand as inputs.

### Other limits

- The design prevents fresh mistakes through these parking routes. It does not reconstruct the lost history of an old saved set of plans that already disagrees.
- It depends on future ways of replacing the selected plan observing the same parking rule.
- I have not measured the cost on a very large day with many alternate plans.
- The random runs and focused cases give substantial evidence, without exhausting every possible sequence of presses or contradictory arrangement.
- No comparison, signature or waiting-list test was weakened to obtain a pass.

**My recommendation is to take this design forward for independent review.** The key decision is to preserve the relationships while the edited plan can still supply them. The proposed landing mark is unnecessary for that.

**Rulings:** None newly made. The choices identified above remain design recommendations.

**Not checked:** Browser behaviour, physical devices, the whole suite, a production build and deployment. This was a design trial in the supplied export only. No commit or push.
