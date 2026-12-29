import { DAYS } from './data'
import { SCHED, dayApproved, approvedDays, verLabel, dayCurVer, daySnapOf, deletionKey, moveKey, trackStructuralAdd, isDeleteKey, isMoveKey, protectedWeek, filingRestorePlan, rowsLeftOut, leaveRowsOut, dayPendingItems } from './publish'
import { inputProtected } from './quarantine'
import { isOD, INPUTS, inputsOnDay, inputCoversDate, inpId, inpLabel, goneRequestName, idsOf } from './inputs'
import { UNIT } from './unitview'
import { PEOPLE } from './people'
import { dayKeys } from './restore'
import { reconcileDayFiling } from './slots'
import { keyDay } from './keys'
import { groundOrder } from './order'
import { parseHM } from './time'
import { onCommon } from './grouprows'
import { HOOKS } from './hooks'
import { ridKey, posKey, rowsOf, ensureRowIds } from './rowids'
import { isoDayWords } from './weekstash'
import { rowMayStand, viewOfWeek, standingRow, standsOn } from './overlay'
import { CURWEEK } from './waves'
import { dayIso, verSeq } from './verid'
import { elogTicket } from './editlog'

/* PER-DAY ALTERNATE DRAFTS (owner ask, 15 Aug 26 — "allow me to duplicate the
   current day's schedule and edit over it… if one variable change, they can
   select Draft 2… it is not limited to just three").

   A draft is an ALTERNATE CONTENT BLOB for one day, made before that day is
   published. The live DAYS[di] IS the working copy of the SELECTED draft —
   there is no shadow copy being edited somewhere else. Switching drafts stows
   the live day back into the selected entry's blob, then loads the other blob
   in as the live day. Publishing needs no change at all: setDayApproved
   publishes whatever is live, which is by construction the selected draft —
   that is the whole point of the shape.

   State rides SCHED (engine/publish.ts) rather than a module of its own:
     SCHED.drafts   — {di: [{id, name, d, sign?, signBind?}]}  the day's blobs
                      (sign/signBind ride the blob since 15 Sep 26 — each plan owns
                      its four sign-offs, item 1a)
     SCHED.curDraft — {di: id}                which entry the live day IS
   so it serializes with undo exactly like the AL records do —
   state/history.ts's histSnap/histApply carry both fields explicitly. Like
   the AL list, none of it persists past the session.

   A blob `d` is a deep clone of the WHOLE day object (daySnap's JSON idiom) —
   content only, never a changes slice: a draft is pre-publish by definition,
   so there are no issued marks that could belong to it. The logic lives here,
   not in publish.ts, so that file's verbatim body stays lean; publish.ts's own
   daySnapOf gained the one 'd:<id>' resolution branch (the preview machinery
   reads snapshots only through it), and everything else imports from there. */

export const MAX_DRAFT_NAME = 24

const clone = (o: any) => JSON.parse(JSON.stringify(o))
/* A DAY COMING BACK ONTO THE WORKING COPY NEVER CARRIES FROZEN OIL EVIDENCE
   ([OIL-AUTO-REMOVE] §9.3). `daySnap` attaches the block to the issued day copy,
   so a recovery or a plan swap that clones a snapshot would install a projection
   of the inputs AS THEY WERE — stale OIL, silently, because the credit pass
   reads a present block in preference to deriving one. The live day stores only
   the DECISIONS (`oild`, ordinary content that must survive the clone) and
   re-derives everything else on read. */
const liveDay = (d: any) => { const nd = clone(d); delete nd.oilev; return nd }

/* PER-PLAN SIGN-OFFS (owner, 15 Sep 26 — item 1a): a plan is an alternate VERSION
   of the day and owns its four sign-offs. draftDup/draftSelect stow and load the
   day's sign state on the plan blob alongside its content, so signing Plan B never
   bleeds onto Plan A. Cloned so a stowed blob never shares the object SCHED.sign[di]
   keeps mutating; signBind rides too so validity survives the round trip (a plan-rev
   mismatch alone invalidates a signature — engine/signbind). schedFields already
   serializes sg+sb, so undo/stash carry a plan's sign the same way. */
const signSnap = (di: number) => ({
  sign: clone((SCHED.sign || {})[di] || { cur: '', sked: '', plan: '', appr: '' }),
  signBind: clone((SCHED.signBind || {})[di] || {}),
})
/* A PLAN'S PARKING, STAMPED ON IT (engine/waiting.ts DayDid; state/changelines.ts plansIn; D99): a ticket, under which the history
   keeps who had built the plan as it was parked, and the issue the day stood at then (-1 not out, 0 the Original, n ALn). So when the
   plan is put in again "To go out" can tell one parked before the day went out as it now stands (all it differs by stood on it then:
   whoever puts it in is named) from one parked since (only the record under its ticket can say who built it; none, and nobody is
   named). Set wherever the live day is stowed into a plan, and nowhere else; it rides the plan through Undo, a reload and the week. */
const parkedNow = (di: number): [ticket: string, issue: number] => {
  const ver = dayApproved(di) ? dayCurVer(di) : null
  return [elogTicket(), ver == null ? -1 : verSeq(String(ver))]
}

/* A content-preserving plan transition (a duplicate, or a delete down to one) changes
   only a signature binding's plan-REVISION (currentBind.rev = SCHED.curDraft[di]), not
   the content it signed. Without this, duplicating or collapsing a SIGNED day would
   silently blank its sign-offs (Codex PSF-002 / Fable #1): the copied binding still
   names the old plan revision and fails the rev check. Re-stamp a binding's rev from
   `from` to `to` ONLY when it currently reads `from` — dg/iso/base are still checked,
   so this can never revive a signature the content or issued base has moved out from
   under, it only carries an IDENTICAL-content signature onto its new plan id. */
const restampRev = (bind: any, from: any, to: any) => {
  if (!bind) return
  for (const r of Object.keys(bind)) { if (bind[r] && bind[r].rev === from) bind[r].rev = to }
}

/* ONE REQUEST, ONE ROW (owner, D175, 25 Sep 26): the requests whose row the last whole-day replacement — a load onto
   the working copy, or a plan switch — LEFT OUT because that request already stands on another loaded day
   (publish.ts rowsLeftOut), with whose it is, what, and those days' names. Read by both doors' messages right after the
   replacement, through rowsLeftSentences — the one wording, so the load and the switch cannot word it two ways. */
export let ROWSLEFT: Array<{ id: string, who: string, what: string, days: string[], dead?: boolean, unknown?: boolean }> = []
/* The load alone: it marks the rows it keeps itself (markKept), AFTER putting back the version's filings (D98) — marked against the filing
   it is about to restore, a row the version issued dead ('u' — the FULL check, Astra's final read #2) would read standing, and the
   filing could never go back. A plan coming in keeps no row of its own (levelGround, below). */
const leaveOut = (di: number, nd: any) => {
  const out = rowsLeftOut(di, nd)
  leaveRowsOut(nd, out.map(x => x.id))
  ROWSLEFT = [...out.map(leftWords), ...deletedLeft(di, nd)]
}
const leftWords = (x: ReturnType<typeof rowsLeftOut>[number]): (typeof ROWSLEFT)[number] => {
    /* named from the request; from the row itself if the request is gone (the row carries whose and what — the
       pending list's own fallback, D114-2) */
    const inp: any = INPUTS.find((i: any) => inpId(i) === x.id), r: any = x.row || {}
    const csOf = (pid: any) => (pid && (PEOPLE as any)[pid] ? (PEOPLE as any)[pid].cs : String(pid || ''))
    const who = inp ? idsOf(inp).map(csOf).join(', ') : csOf(r.who)
    const what = inp ? inpLabel(inp) : (goneRequestName(r) || 'A request')
    /* a row whose request stands on ANOTHER week names that day ([REQ-ORPHAN-ROW], 28 Sep 26 — "on Sun 19 Jul's programme") */
    /* …and one whose request covers a saved week that cannot be read is left out on that unknown, and says so (Astra's
       final read #1) — never an empty day name */
    if (x.away === 'unreadable') return { id: x.id, who, what, days: [], unknown: true }
    return { id: x.id, who, what, days: x.away ? [isoDayWords(x.away)] : x.days.map(dj => String((DAYS[dj] || {}).dow || '')) }
}
/* …and a DELETED man is never put back on a day from his cutoff ([POST-OUT-OUTCOMES], D297): stripped from the
   incoming day, and the same message says so */
const deletedLeft = (di: number, nd: any): typeof ROWSLEFT => HOOKS.stripDeleted(di, nd).map((cs: string) => ({ id: 'dead:' + cs, who: cs, what: '', days: [], dead: true }))
/* AN INPUT'S ROW GOES BY THE INPUT, NEVER BY THE PLAN (owner, D4781, D4783, 29 Dec 26). Whether a meeting or any other input is on the
   programme is the input's own, one answer for the whole day; a plan is its scheduler's own rows, boxes and lines. So every plan takes the
   live day's answer: out of it goes every row of an input that is deleted, rejected, under Unavailable or no longer on this day (`on`: the
   inputs that have a row on the day as it stands), and into it comes the row, as it stands on the live day and under the same id, of every
   input on the programme that the plan has no row for. Before this, a plan parked while a meeting was on brought it back after it was
   rejected or deleted, and one parked before it was filed took it off a published day. A read-only input (quarantine.ts) stays as the live
   day has it, whatever its filing says. A LOAD is not this: an older version brings back what it had (D363, D98).

   EVERY PLAN IS A WHOLE SHEET, THE ORDER OF ITS ROWS WITH IT, AND A PICK PUTS THE SHEET DOWN AS IT STANDS (the owner's design, D4785, after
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
/* a row by its input, else by its own id ('' for a row with neither, which nothing is asked about); its start, none last */
const nameOf = (g: any): string => (g.src ? 's' + g.src : g.rid ? 'r' + g.rid : '')
const startOf = (g: any): number => parseHM(g.str) ?? Infinity
/* where each row of a list stands, and its start there */
type Spots = Map<string, { i: number; t: number }>
const spotsOf = (list: any): Spots => {
  const at: Spots = new Map()
  for (const [i, g] of ((list || []) as any[]).entries()) if (g && nameOf(g) && !at.has(nameOf(g))) at.set(nameOf(g), { i, t: startOf(g) })
  return at
}
/* on which side of the line `q` the input `g` stands there: 1 over it, -1 under it, 0 where one of them is not there, or, asked of one start, their starts differ */
const sideIn = (at: Spots, g: any, q: any, oneStart: boolean): number => {
  const a = at.get(nameOf(g)), b = at.get(nameOf(q))
  return !a || !b || (oneStart && a.t !== b.t) ? 0 : a.i < b.i ? 1 : -1
}
/* THE LIVE DAY AS IT IS LEFT, against the same day as it was put in (`base`: the record kept of the plan in use holds its list as it was put
   in; draftSelect and draftDup write it, and until the plan is left only keepHandOrder does). What stands the other way than it was put in is what changed;
   what stands as it was put in is no news to any plan, and each keeps its own.
   `landed`: the inputs that came to their place since: filed, accepted again, back from another day, or given another start; and, where two
   of one start changed places, the lower one on the live day, for a landing goes to the foot. A DRAGGED list says nothing of the second
   kind: a hand's order is that plan's own (D4785).
   `byHand`: the inputs whose place on the live day a hand has had a part in, every one while the list is dragged and those noted at its Auto
   sort (keepHandOrder); one of them that landed is placed on the other plans as if the live day said nothing of where.
   `level`: the very list that was put in, so the parked plans are level with it already. (A row whose input is off the day is not asked: an
   older version loaded can hold one, and so can that record.) */
type Leaving = { live: any; on: Map<string, any>; level: boolean; day: Spots; base: Spots; issued: Spots; shelf: Spots[]; landed: Set<string>; byHand: (g: any) => boolean }
function asLeft(di: number): Leaving {
  const live = DAYS[di], on = inputRows(live), cur = dayDrafts(di).find((x: any) => x.id === curDraftId(di)), put = cur && cur.d
  const rows = (d: any): any[] => ((d && d.ground) || []).filter((g: any) => !g.src || on.has(String(g.src)))
  const list = (d: any) => JSON.stringify([!!d.gman, rows(d).map((g: any) => [nameOf(g), startOf(g)])])
  const base = spotsOf(rows(put)), landed = new Set<string>(), foot = new Map<number, number>()
  for (const g of on.values()) {
    const b = base.get(nameOf(g)), t = startOf(g)
    if (!b || b.t !== t || (!live.gman && b.i < (foot.get(t) ?? -1))) landed.add(nameOf(g))
    else foot.set(t, b.i)
  }
  const ver = dayApproved(di) ? dayCurVer(di) : null, snap: any = ver != null ? daySnapOf(di, ver) : null, noted = new Set<string>((cur && cur.hand) || [])
  return {
    byHand: (g: any) => !!live.gman || noted.has(nameOf(g)), live, on, level: !!put && list(put) === list(live), day: spotsOf(live.ground), base, landed, issued: spotsOf(snap && snap.d && snap.d.ground),
    shelf: dayDrafts(di).filter((p: any) => p !== cur && p.d && !p.d.gman).map((p: any) => spotsOf(p.d.ground)),
  }
}
/* AUTO SORT ON A LIST SOMEBODY DRAGGED (reorder.ts sortGround): the list is drawn by its starts again, and the order the hand gave the rows of
   one start stays in it. That order is this plan's own, after the sort too (D4785), so it is noted as the order the plan was put in with, and
   no other plan takes it as the plan is left. An input that came or was given another start meanwhile is news still, so it is left out of that list
   and named beside it (`hand`, on the plan's record until the plan is left): it goes to the other plans, but not the place the hand gave it. */
export function keepHandOrder(di: any): void {
  const cur = dayDrafts(di).find((x: any) => x.id === curDraftId(di)), live = DAYS[+di]
  if (!cur || !cur.d || !live) return
  const was = spotsOf(cur.d.ground), there = spotsOf(live.ground), news = live.ground.filter((g: any) => g.src && was.get(nameOf(g))?.t !== startOf(g)).map(nameOf)
  if (news.length) cur.hand = [...new Set([...(cur.hand || []), ...news])]
  cur.d = { ...cur.d, gman: live.gman, ground: clone([
    ...live.ground.filter((g: any) => !g.src || was.get(nameOf(g))?.t === startOf(g)),
    ...(cur.d.ground || []).filter((g: any) => g.src && !there.has(nameOf(g))),
  ]) }
}
/** A plan's Ground Programme level with the live day: the inputs' rows the live day's, word for word; the plan's own rows its own, in
 *  their own order. */
function levelGround(day: Leaving, plan: any): any[] {
  const { on } = day, had = new Set<string>(), rows: any[] = []
  for (const g of ((plan && plan.ground) || [])) {
    const id = g.src && String(g.src)
    if (!id) rows.push(g)
    else if (on.has(id) && !had.has(id)) { had.add(id); rows.push(clone(on.get(id))) }
  }
  const came = [...on.values()].filter((g: any) => !had.has(String(g.src)))
  if (day.level && !came.length) return rows
  return plan.gman ? besideRows(rows, day.live, came) : amongLines(day, rows, came)
}
/* A LIST SOMEBODY DRAGGED: the plan's places stand, every one, for a hand gave them; only an input the plan has no row for comes in, under
   the nearest row over it on the live day as drawn that the plan has too, else over the nearest one under it. */
function besideRows(rows: any[], live: any, came: any[]): any[] {
  const day: any[] = groundOrder(live.ground, live.gman).map((x: any) => x.row), isNew = new Set(came)
  for (const [i, g] of day.entries()) {
    if (!isNew.has(g)) continue
    const at = spotsOf(rows), near = (list: any[]) => list.map((x: any) => at.get(nameOf(x))?.i).find(n => n !== undefined)
    const up = near(day.slice(0, i).reverse()), down = near(day.slice(i + 1))
    rows.splice(up !== undefined ? up + 1 : down ?? rows.length, 0, clone(g))
  }
  return rows
}
/* A LIST DRAWN BY ITS STARTS. The plan's own lines are the frame: none is moved, added or dropped. The inputs stand among them in one order:
   the plan's own, but for each that landed on the live day since it was put in, which goes under those of its start it stands under there
   (one whose place there is a hand's, as on the day that went out, else at the foot, as a filing lands).
   And each stands among the lines where the plan had it, moved only as far as the live day makes it:
   - past a line the live day has too, of the same start, that it has passed there since the day was put in;
   - behind an input of its start that it has to follow.
   So a line keeps its neighbours, whatever goes and comes back, and an order somebody's hand gave stays on its plan. One that landed stands
   to a line of its new start as on the live day; if the live day has not the line, as on the day that went out (a meeting taken off and put
   back is back where it was: slots.ts acceptInput); else as on the first plan of the day that has them both, so that plans with one line
   stand alike though a sort had left them unlike while nobody could see it; else at the foot, as a filing lands. One given another start and
   passed over by none of these keeps its stored place, unseen, and has it again when it comes back.
   WHAT GIVES WAY where not all can be had, first to last: the side of a line of another start, which nobody sees; the side a line of its
   own start had on the plan, or on the day that went out; the side one has on the live day; the inputs' order; the lines' order never. */
function amongLines(day: Leaving, rows: any[], came: any[]): any[] {
  const { on, base, issued, shelf } = day, lines = rows.filter((g: any) => !g.src), mine = spotsOf(rows)
  const isNew = new Set(came.map(nameOf)), lands = (g: any) => isNew.has(nameOf(g)) || day.landed.has(nameOf(g))
  /* the inputs in their one order */
  const inputs = rows.filter((g: any) => g.src && !lands(g)), all = [...on.values()]
  for (const g of all) {
    if (!lands(g)) continue
    const at = spotsOf(inputs), places = (list: any[]) => list.flatMap((x: any) => at.get(nameOf(x))?.i ?? [])
    const same = (list: any[]) => list.filter((x: any) => startOf(x) === startOf(g)), its = same(day.byHand(g) ? inputs : all), k = its.indexOf(g)
    let over = places(its.slice(0, k)), under = places(its.slice(k + 1))
    if (day.byHand(g)) {
      over = places(its.filter((x: any) => sideIn(issued, x, g, true) > 0)); under = places(its.filter((x: any) => sideIn(issued, x, g, true) < 0))
      if (!over.length && !under.length) over = places(its)
    }
    inputs.splice(over.length ? Math.max(...over) + 1 : under.length ? Math.min(...under) : inputs.length, 0, g)
  }
  /* on which side of each line an input is asked to stand, and how much that weighs: more than 0 over it, less than 0 under it */
  const W = lines.length + 1
  const asks = (g: any): number[] => lines.map((q: any) => {
    const new_ = lands(g), seen = startOf(q) === startOf(g), now = day.byHand(g) ? 0 : sideIn(day.day, g, q, seen)
    if (now && (new_ || sideIn(base, g, q, seen) !== now)) return now * (seen ? W ** 3 : W)
    if (!seen) return sideIn(mine, g, q, false)
    return W ** 2 * (new_ ? sideIn(issued, g, q, true) || (shelf.map(p => sideIn(p, g, q, false)).find(Boolean) ?? 0) : sideIn(mine, g, q, false))
  })
  /* how many lines stand over each input: where the least that is asked is crossed, and of places as good the lowest */
  const at = new Map<any, number>()
  const put = (g: any): void => {
    const i = inputs.indexOf(g), a = asks(g), its = (list: any[]) => list.filter((x: any) => at.has(x) && startOf(x) === startOf(g)).map((x: any) => at.get(x)!)
    let best = 0, least = Infinity
    for (let n = Math.max(0, ...its(inputs.slice(0, i))); n <= Math.min(lines.length, ...its(inputs.slice(i + 1))); n++) {
      const crossed = a.reduce((sum, x, j) => sum + Math.max(j < n ? x : -x, 0), 0)
      if (crossed <= least) { best = n; least = crossed }
    }
    at.set(g, best)
  }
  for (const g of inputs) if (!lands(g)) put(g)
  for (const g of inputs) if (lands(g)) put(g)
  return [...lines, null].flatMap((q: any, n) => [...inputs.filter((g: any) => at.get(g) === n).map(clone), ...(q ? [q] : [])])
}
/* THE LIVE DAY IS LEFT: every plan parked is brought level with it, and it is parked itself. One body for the switch and the copy, the two
   places where a plan is parked. `picked`: the plan going in, brought level by dayFromPlan. `away`: the rows a plan lost to another day this
   way, kept beside its day, never on it, until it is picked: it is then that its own note names them (D175). */
function levelPlans(di: number, cur: any, picked?: any): void {
  const day = asLeft(di)
  for (const p of dayDrafts(di)) {
    if (p === cur || p === picked || !p.d) continue
    const lost = [...(p.away || []), ...(p.d.ground || []).filter((g: any) => g.src && !day.on.has(String(g.src)) && inputOf(g.src))]
    p.d = { ...p.d, ground: levelGround(day, p.d) }
    if (lost.length) p.away = [...new Map(lost.map((g: any) => [String(g.src), g])).values()]
  }
  if (cur) { Object.assign(cur, { d: clone(DAYS[di]), ...signSnap(di), parked: parkedNow(di) }); delete cur.hand }
}
/* THE DAY A PLAN MAKES ONCE IT IS PICKED — the one body for the pick (draftSelect) and for the look at it (ui/html.ts withDaySnap), so the
   look shows the day the pick leaves. Pure: the plan's own record and the live day are read, never changed. `left`: the rows whose input
   now stands on another day, for the switch's sentence (D175); a rejected, deleted or Unavailable one is off every plan and is not told
   of, and nor is one the live day has. */
export function dayFromPlan(di: any, planDay: any, away: any[] = []): { day: any; left: typeof ROWSLEFT } {
  const live = DAYS[+di], day = liveDay(planDay), now = asLeft(+di)
  const moved = rowsLeftOut(+di, { ...day, ground: [...(day.ground || []), ...away] }).filter(x => { const r = inputOf(x.id); return !now.on.has(x.id) && r && r.acc !== 'r' && r.acc !== 'u' })
  const left = [...moved.map(leftWords), ...deletedLeft(+di, day)]
  day.ground = levelGround(now, day)
  day.today = !!(live && live.today)
  return { day, left }
}
/* THE DAY A LOAD ONTO THE WORKING COPY WILL LEAVE — for its confirm's count ("Discard N edits", publish.ts dayDiscardCount;
   Fable's round-2 F5): the version's day through the load's own steps (D175's leave-out, the deleted strip by the request's
   current holder, `kept`), then worked out with the rest of the week as the after-command pass will work it out
   (overlay.ts viewOfWeek) — on copies, so nothing live moves. Not simulated: the filings the load puts back (D98), whose only
   effect here is a request it takes off or files under Unavailable, which then does not land. */
export function dayAsLoadLeaves(di: number, snapDay: any): any {
  di = +di
  const nd = liveDay(snapDay)
  const left = rowsLeftOut(di, nd)
  if (left.length) leaveRowsOut(nd, left.map(x => x.id))
  HOOKS.stripDeleted(di, nd)
  markKept(nd)
  nd.today = !!(DAYS[di] && DAYS[di].today)
  const ctx = {
    loaded: true,
    issued: (dj: number) => {
      if (!dayApproved(dj)) return null
      const ver = dayCurVer(dj)
      return (ver != null ? daySnapOf(dj, ver) : null) || {}
    },
  }
  /* like with like: the count compares with the day ON SCREEN, which the app always shows worked out (the working-out is
     idempotent over it). A week never worked out — a unit test's hand-set week, no load or boot — keeps the count's old
     measure, the version's day with D175's leave-out only, rather than blame the load for rows the screen never had. */
  /* …and with the names the SAVED week holds (the code read's F1, [LW-LOAD-RELAND-RID]): the after-command pass works from
     the saved copy, where a dead row the screen drops still holds its name, so a row it lands is named past that one; these
     copies of the screen must name it the same. After the load the saved copy of this day is the day the load installed. */
  const base = HOOKS.baseRowIds ? HOOKS.baseRowIds() : undefined
  const live = DAYS.map((d: any) => clone(d))
  viewOfWeek(String(CURWEEK), live, { ...ctx, taken: base })
  if (JSON.stringify(live[di]) !== JSON.stringify(DAYS[di])) return nd
  const days = DAYS.map((d: any, j: number) => (j === di ? nd : clone(d)))
  viewOfWeek(String(CURWEEK), days, { ...ctx, taken: HOOKS.baseRowIds ? HOOKS.baseRowIds(di) : undefined })
  return days[di]
}
HOOKS.dayAsLoadLeaves = dayAsLoadLeaves
/* THE HOLDER'S CHOICE, KEPT ([DB-READINESS] group A, phase 6 (c) — D363's letter, "every row that version had"): a row the
   incoming day brings whose request is gone, is not an activity, is filed under Unavailable or no longer covers the day
   would be taken away the moment the day is worked out (engine/overlay.ts rule 1 / 2). It is the holder's to bring back,
   so it is marked `kept` and stands — until its request can stand on that day again, when it is the request's row once
   more (rule 3). Every other request row keeps the `srcv` it carries — the version's own, frozen at issue; a plan's, as
   parked — so what the request has changed since is re-made (rule 6; Fable's round-2 F1: stamping the current fingerprint
   here left a handed-over request's row with its old holder for good). */
function markKept(nd: any) {
  for (const row of ((nd && nd.ground) || [])) {
    if (!row || !row.src) continue
    const r: any = (INPUTS as any[]).find((i: any) => i && String(i.iid || '') === String(row.src))
    if (r && (inputProtected(r) || rowMayStand(r, nd.dt))) delete row.kept
    else row.kept = true
  }
}
/* …and the member inputs changed since the day was issued, which a load never puts back — a member's record is his, and
   it may cover other days (AM1; the plan's layer 1, built after Fable's code read F5, 26 Sep 26): after the load the day
   still reads them pending, so the sentence says why. Read AFTER the load. '' when there are none. */
export function inputsLeftSaid(di: any): string {
  const items = dayPendingItems(+di)
  const n = items.filter((x: any) => !!x.val && !x.inp).length
  /* …and an input filed since the day went out, which landed on the programme: a load puts its filing back "fresh" and
     it lands again, so it stays ([DISCARD-FILING-NOOP]) — "already at the Original" beside its "1 pending" says why */
  /* …and one the day already held when it went out — under Unavailable, or parked — since moved onto the programme, which
     a load leaves as filed when it covers another day too (filingRestorePlan; [LW-LOAD-RELAND-RID]): "filed since
     publishing" was untrue of it. Told apart by the version's own list of the inputs it went out with (snap.inp). */
  const ver = dayCurVer(+di), snap: any = ver != null ? daySnapOf(+di, ver) : null
  const held = (x: any) => { const id = String((x.inp && x.inp.addr) || '').replace(/^inp:\d+\./, ''); return !!(id && snap && snap.inp && Object.prototype.hasOwnProperty.call(snap.inp, id)) }
  const adds = items.filter((x: any) => x.kind === 'add' && !!x.inp)
  const m = adds.filter((x: any) => !held(x)).length, mv = adds.length - m
  /* a sentence of its own (owner D863, 15 Oct 26 — the load's note is short plain sentences) */
  return (n ? ` ${n === 1 ? "1 change to a member's input stays" : n + " changes to members' inputs stay"} pending. A load never puts back a member's own input.` : '')
    + (m ? ` ${m === 1 ? '1 input filed since publishing stays' : m + ' inputs filed since publishing stay'} on the programme, pending.` : '')
    + (mv ? ` ${mv === 1 ? '1 input moved onto the programme since publishing stays' : mv + ' inputs moved onto the programme since publishing stay'} there, pending.` : '')
}
/* A ROW LEFT OUT, AS A SENTENCE — for the load's note (owner D863, 15 Oct 26 — "Shorten it") and the plan switch's
   (owner D865, 15 Oct 26 — "the same way"); it replaced the older " · Bane · Meeting left out — …" clauses, whose last
   user the switch was. '' when nothing was left out. */
export function rowsLeftSentences(list: Array<{ who: string, what: string, days: string[], dead?: boolean, unknown?: boolean }>): string {
  return (list || []).map(x => {
    const whose = x.who ? `${x.who}'s ${x.what}` : x.what
    return x.dead ? ` ${x.who} is left out: he has been deleted.`
      : x.unknown ? ` ${whose} is left out. It may be on another week that could not be read: load that week, then accept it here if it is not.`
      : ` ${whose} is left out because it is on ${x.days.join(' and ')}'s programme.`
  }).join('')
}

/* the day's draft list — empty array (not undefined) when the day has none,
   so every caller can .map/.length without a guard */
export function dayDrafts(di: any): any[] {
  return ((SCHED.drafts || {})[+di]) || []
}

/* which entry the live day currently is, or undefined when the day has no
   drafts (or the stamp went stale under a hand-edit — callers treat that the
   same as "no selection", and the next dup/select restamps it) */
export function curDraftId(di: any) {
  return (SCHED.curDraft || {})[+di]
}

/* 'd:<id>' — the version-string shape daySnapOf resolves for a draft preview */
export function isDraftVer(ver: any) {
  return typeof ver === 'string' && ver.slice(0, 2) === 'd:'
}

/* the label a version string reads as wherever versions are labelled: a
   draft ver names its draft, everything else stays verLabel's business */
export function draftVerLabel(di: any, ver: any) {
  if (!isDraftVer(ver)) return verLabel(ver)
  const t = dayDrafts(di).find((x: any) => 'd:' + x.id === ver)
  return t ? t.name : 'Draft'
}

/* ids are per-day (the list lives under its day key and DPREV's 'd:<id>'
   entries are per-day too), minted as max numeric suffix + 1 over the day's
   OWN list rather than a module counter — deterministic across the histApply
   round trips a module counter would not survive, and two days reusing 'dr1'
   can never meet. */
const newId = (list: any[]) => {
  let n = 0
  list.forEach((t: any) => { const m = /^dr(\d+)$/.exec(String(t.id)); if (m) n = Math.max(n, +m[1]!) })
  return 'dr' + (n + 1)
}

/* the next default name: LETTERED plans (owner, 15 Sep 26 — "Draft" became
   "Plan", lettered A/B/C). Walk the sequence Plan A … Plan Z, then Plan 27, Plan
   28, … and return the first name NO existing entry holds. Comparing whole
   candidate NAMES (not just the letter index) is load-bearing: past Z the fallback
   is numeric, and a letter-only "used" set would never mark "Plan 27" used and so
   would mint it forever (Codex PS-005 / Fable #1). It also means a rename to
   "Plan C" frees C for reuse and blocks a fresh "Plan C" — one uniqueness rule,
   the same day-wide invariant draftRename enforces. */
const nextName = (list: any[]) => {
  const names = new Set(list.map((t: any) => String(t.name)))
  for (let i = 0; ; i++) {
    const nm = 'Plan ' + (i < 26 ? String.fromCharCode(65 + i) : String(i + 1))
    if (!names.has(nm)) return nm
  }
}

/* Duplicate the live day into a new draft and switch the working copy to it.
   FIRST ever call on a day: the live day is stowed as "Draft 1" AND a copy is
   minted as "Draft 2", selected — one tap turns "the schedule" into two named
   alternatives, which is the owner's own phrasing of the feature. Later
   calls: stow live into the selected entry, mint "Draft N" as a copy of live,
   select it.
   A PUBLISHED day duplicates too (owner, 15 Aug 26 — the original refusal is
   gone; see rebaseDayPending below for why switching became safe). A dup
   changes no content at all — live is stowed and an identical copy selected —
   so the day's pending marks are left exactly as they were: whatever was
   already heading for the next AL still is.
   No histPush/reflow here — the UI caller's afterSchedMutate() owns the one
   undo step, the same contract restoreDayVersion and applyDayTpl carry. */
export function draftDup(di: any) {
  di = +di
  if (!DAYS[di]) return null
  /* READ-ONLY QUARANTINE (P2-REV2-02): an unsupported / wrong-week book is frozen
     and its engine cannot safely re-key it, so no structural mutation is accepted.
     draftDup stows the live day into a blob and installs a clone — a DAYS[di]
     mutation whose result the preserved-blob writeback would silently discard on
     reload. Every draft/recovery/whole-day mutator carries this same guard; it
     addresses only the loaded week, so protectedWeek() is the exact test. */
  if (protectedWeek()) return null
  SCHED.drafts = SCHED.drafts || {}
  SCHED.curDraft = SCHED.curDraft || {}
  const list = SCHED.drafts[di] = SCHED.drafts[di] || []
  /* STOW HARDENING (Fable #2 / Astra RID-IR-05): mint any missing id on the live
     day BEFORE cloning it into a blob, so a parked draft never carries an id-less
     row. UI paths already histPush (mint) between an add and a stow, but a
     programmatic path (e.g. applyDayTpl, which strips ids, then draftDup before
     the caller's histPush epilogue) could otherwise stow id-less rows that
     backfillSnapshotIds would later position-pair to an unrelated live row. In
     production the day already carries its ids, so this is a no-op. */
  ensureRowIds(DAYS)
  if (!list.length) {
    /* DRAFTS KEEP THEIR IDS (11 Sep 26, revised after five red-team rounds).
       A saved draft is an alternate VERSION of the same day, not an independent
       copy — the live day, its parked drafts and its issued document all speak
       ONE rid-space, so switching between them installs a blob that already
       resolves against every frozen amendment. So draftDup no longer strips or
       re-mints: both blobs are plain clones of the live day, sharing its ids.
       (Contrast a DAY TEMPLATE / DUPLICATED WAVE, which genuinely COEXIST in the
       live model and must still strip — ensureRowIds would otherwise dedupe them;
       a parked draft never coexists in DAYS, so its shared ids never meet the
       first-seen dedupe.) A genuinely new row added inside a draft still gets a
       fresh id at the next histPush, so a real add is never read as a survivor —
       which is what let the swap-time adoption gate (and its RID-R4-01 hole) be
       removed entirely. */
    /* both blobs copy the live day's current sign state (they are identical copies
       of the live day), so a day SIGNED before it was duplicated carries its
       sign-offs into both plans — validity is still recomputed per plan (item 1a).
       The pre-dup day had no plan (rev ''), so re-stamp each destination's binding
       rev to its own id, and the live copy (which IS Plan B) to Plan B's id, or the
       identical-content signatures would read invalid (restampRev above). */
    const a = { id: newId(list), name: nextName(list), d: clone(DAYS[di]), ...signSnap(di), parked: parkedNow(di) }   // Plan A
    list.push(a)
    const t = { id: newId(list), name: nextName(list), d: clone(DAYS[di]), ...signSnap(di) }   // Plan B, selected
    list.push(t)
    SCHED.curDraft[di] = t.id
    restampRev(a.signBind, '', a.id)                       // Plan A IS the pre-dup day
    restampRev(t.signBind, '', t.id)                       // Plan B is an identical copy
    restampRev((SCHED.signBind || {})[di], '', t.id)       // the live day IS Plan B now
    return t
  }
  const cur = list.find((x: any) => x.id === SCHED.curDraft[di])
  /* a later dup: stow live into the entry being left behind and mint a new
     entry as a plain clone of live — both keep live's ids (keep-ids, above) and
     both carry the live sign state (per-plan sign-offs, item 1a) */
  levelPlans(di, cur)
  const t = { id: newId(list), name: nextName(list), d: clone(DAYS[di]), ...signSnap(di) }
  list.push(t)
  SCHED.curDraft[di] = t.id
  /* the new plan is an identical copy of the plan just left (cur) — carry cur's
     signatures onto the new plan id so an identical copy stays signed (cur's own
     blob keeps its rev and stays valid for cur). */
  const from = cur ? cur.id : ''
  restampRev(t.signBind, from, t.id)
  restampRev((SCHED.signBind || {})[di], from, t.id)
  return t
}

/* Switch the live day to another draft: stow live into the currently-selected
   entry, install a CLONE of the target blob as DAYS[di] (a clone, so editing
   the live day never reaches back into the stowed copy), re-stamping `.today`
   from the live day — 'today' tracks the calendar, not the document (the
   restoreDayVersion precedent, engine/restore.ts:90-110).
   On an UNPUBLISHED day the day's own SCHED.pending/SCHED.added keys are
   retired the same way restoreDayVersion retires them: the swap does not line
   up old and new row indices, so a stale address may now point at a different
   row entirely — each draft's edits were recorded while IT was live and stop
   meaning anything the moment it is not. Retiring costs nothing there: a
   draft day's pending marks never reach an AL anyway (publishableKeys skips
   unpublished days), and first publish spends them wholesale.
   On a PUBLISHED day (owner, 15 Aug 26 — "change to draft 1 to publish as
   AL1") the marks are NOT retired but REBASED: rebaseDayPending recomputes
   the whole day's pending set as the true diff between the new live content
   and the issued snapshot, so the next AL carries exactly what hand-editing
   to the same result would have carried. That is what retired the old
   "Reopen the day first" refusal — the divergence it existed to prevent is
   no longer silent.
   Deliberately NO histPush and NO reflow — the UI caller's afterSchedMutate()
   is the single undo step, exactly the restore/applyDayTpl contract.
   Refuses (returns false): unknown id, or the already-selected id (nothing to
   do, and "stow then reload yourself" must not clobber live edits with a
   stale stow). */
export function draftSelect(di: any, id: any) {
  di = +di
  ROWSLEFT = []
  if (!DAYS[di]) return false
  if (protectedWeek()) return false   // read-only quarantine — never swap a frozen day (P2-REV2-02)
  const list = dayDrafts(di)
  const t = list.find((x: any) => x.id === id)
  if (!t) return false
  const curId = curDraftId(di)
  if (id === curId) return false
  const cur = list.find((x: any) => x.id === curId)
  /* a stale/missing selection stamp means there is no entry that owns the
     live content — skip the stow rather than guess which blob to overwrite.
     Mint before the stow (Astra RID-IR-05) so the stowed blob never carries an
     id-less row; a no-op in production where the day already has its ids. */
  if (cur) ensureRowIds(DAYS)
  /* the inputs' rows as the live day has them (levelGround, above), and a row whose request has since been put on another day left out and
     named by the caller's message (D175). So the pick changes no input's filing, and there is none to reconcile, as a load and a
     template must (slots.ts reconcileDayFiling). Then the day left is parked as it was left (a plan is what you leave it as;
     reqonerow.test.tsx pins it) and the others brought level with it. The record of the plan picked keeps its list as it is put in
     (asPutIn) and, till the plan is left, the rows it had of inputs that are off the day (the same test) */
  const { day, left } = dayFromPlan(di, t.d, t.away)
  levelPlans(di, cur, t)
  delete t.away
  ROWSLEFT = left
  DAYS[di] = day
  const there = spotsOf(day.ground)
  t.d = { ...t.d, ground: clone([...day.ground, ...(t.d.ground || []).filter((g: any) => g.src && !there.has(nameOf(g)))]) }
  if (dayApproved(di)) {
    rebaseDayPending(di)
  } else {
    Object.keys(SCHED.pending).forEach((k: any) => { if (keyDay(k) === di) delete SCHED.pending[k] })
    Object.keys(SCHED.added || {}).forEach((k: any) => { if (keyDay(k) === di) delete SCHED.added[k] })
  }
  /* PER-PLAN SIGN-OFFS (owner, 15 Sep 26 — item 1a): load the incoming plan's own
     sign state (the outgoing plan's was stowed on its blob above). A plan never
     signed reads empty; one that was signed comes back green, because signBind rode
     the blob and its plan-rev now matches curDraft again. */
  SCHED.sign = SCHED.sign || {}
  SCHED.sign[di] = clone(t.sign || { cur: '', sked: '', plan: '', appr: '' })
  SCHED.signBind = SCHED.signBind || {}
  SCHED.signBind[di] = clone(t.signBind || {})
  SCHED.curDraft = SCHED.curDraft || {}
  SCHED.curDraft[di] = id
  return true
}

/* ---- the published-day pending rebase (owner, 15 Aug 26) ------------------
   After a wholesale content swap on a published day, per-key pending marks
   recorded against the OLD content stop meaning anything — but wiping them
   (the unpublished-day treatment) would let the live day diverge from the
   issued document with no pending mark and no AL trail, which is exactly why
   switching used to be refused. So instead: recompute the day's whole mark
   state from scratch against the issued snapshot, using dayKeys (restore.ts)
   — the slot-key walker kept as "executable documentation" is load-bearing
   again. The result is indistinguishable from having hand-edited the live day
   into the draft's shape:
     · a key whose value differs from the issued one  → pending
     · a key matching the issued day                  → wears its issued
       changes-mark again (the restoreDayVersion idiom), so AL tints survive
     · an issued sub-value gone from a SURVIVING row (a who[] hole, a shrunk
       more[]) → pending — the address is stable and the AL carries the clear
     · an issued row/structure gone entirely → one inert del: tombstone per
       row, exactly the granularity the board's own delete buttons mint —
       never via markDeletion/markEdit, whose histPush would shred the
       caller's one-undo-step contract
     · a structure beyond the issued count → a draft-add identity key in
       SCHED.added (the markStructuralAdd vocabulary), so deletionWasIssued
       still answers "add-then-delete is a no-op" and alIssue/unpublishAL
       carry the adds unchanged
     · inp: pending keys are PRESERVED — an input filing addresses INPUTS,
       not the day blob; dayKeys cannot re-derive it and dropping it would
       silently lose a real amendment item
   Positional honesty is accepted: the whole marks machinery is positional, so
   a draft that inserted a row at the front reads as "everything after differs
   plus one row added" — the same thing hand-editing to that result reads as.
   No histPush/reflow here either — this runs inside draftSelect's step. */
export function rebaseDayPending(di: any) {
  di = +di
  const ver = dayCurVer(di)
  const snap = ver != null ? daySnapOf(di, ver) : null
  if (!snap) {
    /* unreachable on an approved day (first publish stamps SCHED.orig) —
       guard for probe/import states with the plain unpublished wipe */
    Object.keys(SCHED.pending).forEach((k: any) => { if (keyDay(k) === di) delete SCHED.pending[k] })
    Object.keys(SCHED.added || {}).forEach((k: any) => { if (keyDay(k) === di) delete SCHED.added[k] })
    return
  }
  const nowD = DAYS[di], wasD = snap.d
  const snapArr: any[] = []; snapArr[di] = wasD
  const now = dayKeys(nowD, di)
  const was = dayKeys(wasD, di)
  Object.keys(SCHED.pending).forEach((k: any) => {
    if (keyDay(k) === di && !/^inp:/.test(String(k))) delete SCHED.pending[k]
  })
  Object.keys(SCHED.added || {}).forEach((k: any) => { if (keyDay(k) === di) delete SCHED.added[k] })
  Object.keys(SCHED.changes).forEach((k: any) => { if (keyDay(k) === di) delete SCHED.changes[k] })
  /* re-install the issued marks — single-hop: keep-ids means the snapshot's
     changes slice is already keyed in the SAME rid-space the live day speaks.
     Only reinstall a mark whose ROW is present in the incoming draft: a mark on
     a row the draft DELETED must not be resurrected into the live changes map, or
     unpublishAL would return a field key no live row holds to pending — a
     dangling amendment (Astra RID-IR-04). A NONROW key (dn:/del:) resolves via
     posKey to itself (non-null) and is kept; the frozen AL record is untouched. */
  Object.keys(snap.c || {}).forEach((k: any) => { if (posKey(k, DAYS) != null) SCHED.changes[k] = snap.c[k] })
  /* markEdit's invariant: a pending key never also wears a changes-mark —
     only the preserved inp: keys can collide here */
  Object.keys(SCHED.pending).forEach((k: any) => { if (keyDay(k) === di) delete SCHED.changes[k] })
  const pend = (k: any) => { SCHED.pending[k] = 1; delete SCHED.changes[k] }

  /* ---- VALUE DIFF, joined by rid ------------------------------------------
     A shared rid may sit at DIFFERENT positions in the live day and the issued
     snapshot (an edit-then-move), so each field is compared to the SAME ROW's
     issued value — located by translating the positional key to rid and back
     into the other structure — never to whatever now shares its position (Astra
     RID-R5-01, which a positional diff drops as a false negative reconcile can
     never repair). A snapshot written before ids cannot resolve the rid and
     falls back to the same position (legacy position-pairing). Marks are STORED
     rid-anchored. */
  /* Only a snapshot written BEFORE ids (no rid on any row) may be position-paired;
     when it carries rids, a rid absent from it is a genuine ADD/REMOVAL, so return
     null (honour null-as-absent) instead of a positional coincidence — Astra
     RID-IR-01, the same rule reconcile applies. */
  const snapHasRids = rowsOf(wasD).some((r: any) => r && r.rid)
  const snapPos = (k: any) => { const p = posKey(ridKey(k, DAYS), snapArr); if (p != null) return p; return snapHasRids ? null : String(k) }
  const livePos = (k: any) => { const p = posKey(ridKey(k, snapArr), DAYS); if (p != null) return p; return snapHasRids ? null : String(k) }
  now.forEach((v: any, k: any) => {
    const sp = snapPos(k)
    if (sp == null || !was.has(sp) || was.get(sp) !== v) pend(ridKey(k, DAYS))   // sp null = absent from a rid-bearing snapshot = a genuine add
  })
  was.forEach((_v: any, k: any) => {
    const lk = livePos(k)
    if (lk == null || now.has(lk)) return         // lk null = the snap row is gone from live → structural (tombstone owns it); has = survives with a value (handled above)
    const rowK = rowKeyOf(String(k))              // only a variable-length sub-list key can outlive its row
    if (!rowK) return                             // a row-level key gone → structural, owned by the set-diff
    const rowLk = livePos(rowK)
    if (rowLk != null && now.has(rowLk)) pend(ridKey(lk, DAYS))   // a who[]/more[]/pax[] hole on a SURVIVING row
  })

  /* ---- STRUCTURAL DIFF = rid SET-DIFFERENCE, ancestor-collapsing ----------
     Attribution is by IDENTITY, not tail index, so an add reordered off the
     tail is still credited to the row that was added and a delete to the row
     that went (Astra RID-02, which the old length+tail form mis-attributed).
     Only the TOPMOST changed rid emits (a whole wave gone is ONE wave
     tombstone, not one per aircraft); the per-kind expansion keeps the exact
     keys/counts the board's own +/✕ buttons mint. A row with no rid falls back
     to its positional path, reducing this to the old length diff for a
     legacy/pristine day. Notes carry no rid, so they stay on the length diff. */
  const enumRows = (d: any): any[] => {
    const out: any[] = []
    ;(d.waves || []).forEach((w: any, gi: number) => {
      const wid = w.rid || `#w${gi}`
      out.push({ id: wid, parent: null, kind: 'wave', gi })
      ;(w.formations || []).forEach((f: any, li: number) => {
        const fid = f.rid || `#w${gi}f${li}`
        out.push({ id: fid, parent: wid, kind: 'formation', gi, li, aircraftN: (f.aircraft || []).length })
        ;(f.aircraft || []).forEach((a: any, ai: number) => out.push({ id: a.rid || `#w${gi}f${li}a${ai}`, parent: fid, kind: 'aircraft', gi, li, ai }))
      })
    })
    ;(d.allhands || []).forEach((r: any, i: number) => out.push({ id: r.rid || `#a${i}`, parent: null, kind: 'programme', i }))
    const s = d.sims || {}
    Object.keys(s).forEach((kind: any) => (s[kind] || []).forEach((r: any, i: number) => out.push({ id: r.rid || `#s${kind}${i}`, parent: null, kind: 'sim', simkind: kind, i })))
    ;(d.dutywaves || []).forEach((b: any, wi: number) => {
      const bid = b.rid || `#b${wi}`
      out.push({ id: bid, parent: null, kind: 'dutyblock', wi })
      ;(b.rows || []).forEach((r: any, ri: number) => out.push({ id: r.rid || `#b${wi}r${ri}`, parent: bid, kind: 'duty', wi, ri }))
    })
    ;(d.ground || []).forEach((r: any, i: number) => out.push({ id: r.rid || `#g${i}`, parent: null, kind: 'ground', i }))
    return out
  }
  const nowRows = enumRows(nowD), wasRows = enumRows(wasD)
  const nowIds = new Set(nowRows.map((r: any) => r.id)), wasIds = new Set(wasRows.map((r: any) => r.id))
  const tomb = (kind: string, n: number) => { for (let i = 0; i < n; i++) pend(deletionKey(di, kind)) }
  nowRows.forEach((r: any) => {
    if (wasIds.has(r.id)) return                                  // a survivor
    if (r.parent != null && !wasIds.has(r.parent)) return         // parent also added → its expansion covers it
    if (r.kind === 'wave') { trackStructuralAdd(`wl:${di}.${r.gi}`); (nowD.waves[r.gi].formations || []).forEach((_f: any, li: number) => trackStructuralAdd(`ff:${di}.${r.gi}.${li}.cs`)) }
    else if (r.kind === 'formation') trackStructuralAdd(`ff:${di}.${r.gi}.${r.li}.cs`)
    else if (r.kind === 'aircraft') trackStructuralAdd(`fr:${di}.${r.gi}.${r.li}.${r.ai}`)
    else if (r.kind === 'programme') trackStructuralAdd(`ap:${di}.${r.i}.prog`)
    else if (r.kind === 'sim') trackStructuralAdd(`sr:${di}.${r.simkind}.${r.i}.label`)
    else if (r.kind === 'dutyblock') trackStructuralAdd(`dl:${di}.${r.wi}`)
    else if (r.kind === 'duty') trackStructuralAdd(`dr:${di}.${r.wi}.${r.ri}.role`)
    else if (r.kind === 'ground') trackStructuralAdd(`gr:${di}.${r.i}.prog`)
  })
  wasRows.forEach((r: any) => {
    if (nowIds.has(r.id)) return
    if (r.parent != null && !nowIds.has(r.parent)) return         // parent also removed → collapsed into it
    if (r.kind === 'formation') tomb('line', r.aircraftN)         // a formation gone → one line per aircraft
    else if (r.kind === 'aircraft') tomb('line', 1)
    else tomb(r.kind, 1)                                          // wave/programme/sim/dutyblock/duty/ground
  })
  /* notes have no rid → a plain length diff, positional adds and tombstones */
  const wasNotes = (wasD.notes || []).length, nowNotes = (nowD.notes || []).length
  if (wasNotes > nowNotes) tomb('note', wasNotes - nowNotes)
  for (let i = wasNotes; i < nowNotes; i++) trackStructuralAdd(`dn:${di}.${i}`)

  /* ---- mov: on a reorder that changed nothing else -------------------------
     An order-only change leaves equal values and empty set-differences, so
     nothing above records it — but reorder.ts requires an issued-row move to be
     an amendment (Fable #1). Compare the SURVIVING rids' order per section; a
     difference mints one mov: for that section. Rid-only (a legacy/no-rid day
     cannot reorder detectably) and survivors only, so displacement caused
     purely by adds/deletes never counts. */
  const wasRidSet = new Set(rowsOf(wasD).map((r: any) => r.rid).filter(Boolean))
  const nowRidSet = new Set(rowsOf(nowD).map((r: any) => r.rid).filter(Boolean))
  const movIf = (kind: string, nowArr: any, wasArr: any) => {
    const a = (nowArr || []).map((r: any) => r.rid).filter((id: any) => id && wasRidSet.has(id))
    const b = (wasArr || []).map((r: any) => r.rid).filter((id: any) => id && nowRidSet.has(id))
    if (a.length > 1 && a.join('') !== b.join('')) pend(moveKey(di, kind))
  }
  movIf('wave', nowD.waves, wasD.waves)
  movIf('programme', nowD.allhands, wasD.allhands)
  movIf('dutyblock', nowD.dutywaves, wasD.dutywaves)
  /* GROUND is displayed through groundOrder(rows, gman) — a manual drag freezes
     the SORTED order into gman and can leave the raw array unchanged, so compare
     the effective DISPLAY order, not the raw array, or a manual ground move is
     missed (Astra RID-REV-03). */
  /* …as DRAWN there: an input's row on the Common Programme is not in its order (owner D955 — grouprows.ts onCommon) */
  movIf('ground', groundOrder(nowD.ground, nowD.gman).filter((x: any) => !onCommon(x.row)).map((x: any) => x.row), groundOrder(wasD.ground, wasD.gman).filter((x: any) => !onCommon(x.row)).map((x: any) => x.row))
  ;[...new Set([...Object.keys(nowD.sims || {}), ...Object.keys(wasD.sims || {})])].forEach((kind: any) => movIf('sim', (nowD.sims || {})[kind], (wasD.sims || {})[kind]))
  /* nested sections, matched by the parent's rid so an add/delete of a whole
     parent never reads as a move of its children */
  const byRid = (arr: any) => { const m = new Map(); (arr || []).forEach((x: any) => { if (x && x.rid) m.set(x.rid, x) }); return m }
  const wWas = byRid(wasD.waves)
  ;(nowD.waves || []).forEach((w: any) => { const ww = w.rid && wWas.get(w.rid); if (ww) {
    movIf('formation', w.formations, ww.formations)
    const fWas = byRid(ww.formations)
    ;(w.formations || []).forEach((f: any) => { const wf = f.rid && fWas.get(f.rid); if (wf) movIf('aircraft', f.aircraft, wf.aircraft) })
  } })
  const bWas = byRid(wasD.dutywaves)
  ;(nowD.dutywaves || []).forEach((b: any) => { const wb = b.rid && bWas.get(b.rid); if (wb) movIf('duty', b.rows, wb.rows) })
}

/* the key whose presence in the live walk means a was-only key's ROW is still
   there — only the variable-length sub-arrays (who[], more[], pax[]) can lose
   a key while their row survives; everything else vanishes only with its row,
   which the tombstones own. null = structural, not this function's business. */
const rowKeyOf = (k: string) => {
  const c = k.indexOf(':'); const p = c < 0 ? '' : k.slice(0, c)
  const a = (c < 0 ? k : k.slice(c + 1)).split('.')
  if (!p) return `fr:${a[0]}.${a[1]}.${a[2]}.${a[3]}`
  if (p === 'a') return `ap:${a[0]}.${a[1]}.prog`
  if (p === 'd') return `dr:${a[0]}.${a[1]}.${a[2]}.role`
  if (p === 's') return `sr:${a[0]}.${a[1]}.${a[2]}.label`
  if (p === 'g') return `gr:${a[0]}.${a[1]}.prog`
  return null
}

/* rename: trimmed, 1..24 chars, and never a duplicate within the day — two
   drafts answering to one name would make the switch toast, the version
   labels and the picker ambiguous at once */
export function draftRename(di: any, id: any, name: any) {
  di = +di
  if (protectedWeek()) return false   // read-only quarantine — the draft list rides the frozen blob (P2-REV2-02)
  const list = dayDrafts(di)
  const t = list.find((x: any) => x.id === id)
  if (!t) return false
  const nm = String(name == null ? '' : name).trim().slice(0, MAX_DRAFT_NAME)
  if (!nm) return false
  if (list.some((x: any) => x.id !== id && x.name === nm)) return false
  t.name = nm
  return true
}

/* delete: any entry EXCEPT the selected one — the selected draft IS the live
   day, and deleting the thing being edited from underneath itself is exactly
   the ambiguity this refusal exists to prevent (the caller toasts "Switch to
   another draft first").
   DELETE DOWN TO ONE CLEARS THE DAY'S PLANS (owner, 15 Sep 26 — B1 option a):
   once only the selected plan is left, the list no longer holds an ALTERNATIVE,
   so the "Plan A" label is meaningless — the day is just its live working copy
   again. Drop SCHED.drafts[di]/curDraft[di] entirely so the selector returns to
   "Live working copy" (the matrix's no-plans state). The live DAYS[di] IS the
   surviving plan's content, so nothing is lost; histApply round-trips the empty
   fields exactly as it round-trips a populated list. */
export function draftDelete(di: any, id: any) {
  di = +di
  if (protectedWeek()) return false   // read-only quarantine — the draft list rides the frozen blob (P2-REV2-02)
  if (id === curDraftId(di)) return false
  const list = dayDrafts(di)
  const i = list.findIndex((x: any) => x.id === id)
  if (i < 0) return false
  list.splice(i, 1)
  if (list.length === 1) {
    /* collapsing to one plan drops the plan structure (the live day is just its
       working copy again, rev ''). Re-stamp the surviving live signatures from the
       plan id to '' so a SIGNED survivor keeps its sign-offs — content is unchanged,
       only the plan-revision (Codex PSF-002 / Fable #1). Do this BEFORE clearing
       curDraft, while it still names the survivor. */
    restampRev((SCHED.signBind || {})[di], String(curDraftId(di)), '')
    if (SCHED.drafts) delete SCHED.drafts[di]
    if (SCHED.curDraft) delete SCHED.curDraft[di]
  }
  return true
}

/* LOAD A PUBLISHED VERSION ONTO THE WORKING COPY (owner, 16 Aug 26 — "the
   view only schedule should still see AL1, it shouldn't go to Original without
   me publishing the working copy"). This is what "Load onto working copy" does
   now — NOT the old rollback. It installs the version's content as the live
   working day and rebases the day's pending set as the true diff against the
   STILL-ISSUED document, exactly as draftSelect does when you switch drafts on
   a published day. It deliberately does NOT touch SCHED.cur: the issued version
   the view page shows is unchanged, so nothing reaches viewers until a new AL
   is published — publishing the loaded-then-edited copy becomes the next AL.
   The single undo step is the UI caller's afterSchedMutate(), the same contract
   draftSelect and restoreDayVersion carry. Refuses (false) an unknown version. */
/* the requests the last load had to leave as filed (they also cover another published day, or their row is landed
   elsewhere) — read by the Load handler's message, right after the load */
export let LOADLEFT: string[] = []
/* …and the requests whose filing the load DID change although they cover another loaded day (their row went with the
   version), with those days' short names — the message names them */
export let LOADMOVED: Array<{ id: string, on: boolean, days: string[] }> = []
/* …AS THEY STAND ONCE THE DAY IS WORKED OUT — read AFTER the after-command pass, by the load's note ([LW-LOAD-RELAND-RID],
   the code read's F2): the moved list is taken straight after the load's reconcile, but the working-out then lands an
   activity the reconcile unfiled again, back on the programme — a course said "off Thursday and Friday too" beside its own
   "moved onto the programme … stays there". Only a move that is still so is said — and where the working-out landed it on
   ANOTHER day (its start day: [LOAD-MOVES-ROW-DAY], a question for him), that day is named, never left silent (walker B3). */
let LOADDAY = -1
export function loadMovedNow(): Array<{ id: string, on: boolean, days: string[], moved?: boolean }> {
  const out: Array<{ id: string, on: boolean, days: string[], moved?: boolean }> = []
  for (const m of LOADMOVED) {
    const x: any = (INPUTS as any[]).find((r: any) => String(inpId(r)) === m.id)
    if (!x) continue
    if ((x.acc === 'g') === m.on) { out.push(m); continue }
    if (x.acc !== 'g') continue
    const on = DAYS.map((d: any, dj: number) => (dj !== LOADDAY && d && standsOn(d, m.id, x)) ? String(d.dow || '').slice(0, 3) : '').filter(Boolean)
    if (on.length) out.push({ id: m.id, on: true, moved: true, days: on })   // never there before: "now", not "again" (the fix read's 1)
  }
  return out
}
export function loadVersionToWorkingCopy(di: any, ver: any) {
  di = +di
  LOADDAY = di
  ROWSLEFT = []
  if (protectedWeek()) return false   // read-only quarantine — never roll a version over a frozen day (P2-REV2-02)
  const snap = daySnapOf(di, ver)
  if (!snap) return false
  /* which requests covering this day also cover ANOTHER loaded day, and how they are filed now — so a filing the load
     changes there too is NAMED (walker B3, 25 Sep 26). A request's filing is one value for every day it covers: the
     load never sets such a one (filingRestorePlan), but when the version takes away the one row a request stood on,
     the reconcile below must take it off the programme (P2-REV2-05 — "on the programme" with no row is a lie), and
     the other day it covers then reads that too. That is the truth, not a slip; it must not be silent. */
  const dt0 = (DAYS[di] || {}).dt
  /* (the schedule in view's own requests — multi-squadron step 3, engine/inputs.ts inputsFor) */
  const multi = inputsOnDay(UNIT, dayIso(String(CURWEEK), di)).filter((inp: any) => inputCoversDate(inp, dt0) && DAYS.some((d: any, dj: number) => dj !== di && d && inputCoversDate(inp, d.dt)))
    .map((inp: any) => ({ inp, was: inp.acc || '' }))
  const nd = liveDay(snap.d)
  /* ONE REQUEST, ONE ROW (D175): the version's row for a request that now stands on another day stays out — putting it
     back would put that request on two days' programmes, and moving the other day is never the load's to do (AM1) */
  leaveOut(di, nd)
  nd.today = !!(DAYS[di] && DAYS[di].today)
  DAYS[di] = nd
  /* an overseas duty on the Ground Programme whose row the loaded version does not hold (D1393 — the narrow read's N1):
     the reconcile below drops its 'g'; its mark must go too, or the after-command landing puts the row straight back */
  const odOn = inputsOnDay(UNIT, dayIso(String(CURWEEK), di)).filter((r: any) => r && isOD(r.type) && r.acc === 'g' && inputCoversDate(r, DAYS[di] && DAYS[di].dt))
  reconcileDayFiling(di)   // every replacement, approved or not (P2-QREV-07)
  for (const r of odOn) if (!r.acc && String(((snap.fil || {})[inpId(r)]) || '') !== 'g') delete r.odGround
  /* …AND PUT BACK WHAT THAT VERSION HAD FILED (owner, D98, 25 Sep 26): a request the scheduler had taken off (or
     filed under Unavailable, or accepted) since goes back to the state the version froze, so the day reads exactly
     as that version — nothing pending. HERE ONLY, never in the general reconcile above: done there, a plan switched
     away and back turned a deliberate removal into a fresh request that flags (Fable's earlier read). What cannot be
     put back without moving another day is left as filed and named (LOADLEFT, for the caller's message). */
  const plan = filingRestorePlan(di, snap.fil)
  plan.put.forEach(({ inp, want }) => {   // the plan already skips a quarantined request
    if (want) inp.acc = want; else delete inp.acc
    /* an overseas duty's Ground Programme is its mark too (D1393): set with 'g', gone with any other filing (the code read's F1) */
    if (isOD(inp.type)) { if (want === 'g') inp.odGround = true; else delete inp.odGround }
  })
  markKept(nd)   // against the filings as the load leaves them
  LOADLEFT = plan.left
  LOADMOVED = multi.filter(x => (x.inp.acc || '') !== x.was).map(x => ({ id: inpId(x.inp), on: x.inp.acc === 'g',
    days: DAYS.map((d: any, dj: number) => (dj !== di && d && inputCoversDate(x.inp, d.dt)) ? String(d.dow || '').slice(0, 3) : '').filter(Boolean) }))
  LOADLEFT = LOADLEFT.filter(id => !LOADMOVED.some(m => m.id === id))
  /* …AND THE WARNINGS THAT VERSION WENT OUT WITH HIDDEN ([WARN-HIDE-KEPT], owner D469 / D471 with D98): the day's working
     hides become the loaded version's own (`w.wo`), so a day loaded back to what is published reads nothing pending. HERE,
     before the caller's afterSchedMutate(), so the load's own command saves them (Fable F8.2). A saved plan carries no
     hides — they belong to the day, not to a plan — so loading one leaves them alone. */
  if (HOOKS.setDayHides && !isDraftVer(ver)) HOOKS.setDayHides(di, ((((snap as any).w || {}).wo) || []) as string[])
  if (dayApproved(di)) {
    rebaseDayPending(di)
  } else {
    Object.keys(SCHED.pending).forEach((k: any) => { if (keyDay(k) === di) delete SCHED.pending[k] })
    Object.keys(SCHED.added || {}).forEach((k: any) => { if (keyDay(k) === di) delete SCHED.added[k] })
  }
  return true
}

/* CLEAR AN UNDONE EDIT'S MARK (owner, 16 Aug 26 — "if original was 0830, I
   change to 0835 you show an edit dotted line, but when I switch back to 0830
   it shouldn't register as a change"). A pending mark means "different from the
   issued document", NOT "this field was touched". noteChange (engine/slots.ts)
   still raises the mark on every edit — it runs BEFORE the new value lands, so
   it cannot tell whether the edit restored the issued value — and this sweep,
   run from afterSchedMutate AFTER the write, drops any pending FIELD key whose
   live value now equals the issued snapshot's, restoring the AL tint that field
   carried when it was issued (snap.c). It only ever REMOVES a stale mark, never
   adds one, so it can never hide a real change; del:/inp: marks (never in
   dayKeys) are left alone by name. A pending FIELD key in NEITHER walk is also
   dropped — see the comment at that branch. Bounded to the published days and
   their own pending field keys.
   AND TO THE DAYS THE COMMAND TOUCHED ([DB-READINESS] group A, phase 1.3 — plan §3, R2-07): a day is one saved row, and
   an ordinary edit must write only the day(s) it changed (under the day lock, only the day its scheduler holds). `only`
   names the days; with none given, the command layer's resolver answers (state/sched-commit.ts — the days whose content
   differs from the command's before-image); outside any command, every published day, as before. */
let TOUCHED: (() => number[] | null) | null = null
export function setTouchedDaysResolver(fn: (() => number[] | null) | null) { TOUCHED = fn }
export function reconcileIssuedMarks(only?: number[]) {
  const days = only ?? (TOUCHED ? TOUCHED() : null)
  approvedDays().forEach((di: any) => {
    if (days && !days.includes(+di)) return
    const pend = Object.keys(SCHED.pending).filter((k: any) => keyDay(k) === di)
    if (!pend.length) return                              // nothing to reconcile — skip the walk
    const ver = dayCurVer(di), snap = ver != null ? daySnapOf(di, ver) : null
    if (!snap) return
    const snapArr: any[] = []; snapArr[di] = snap.d
    const iss = dayKeys(snap.d, di)
    /* Only a snapshot written BEFORE ids (no rid on any row) may be position-paired
       — the legacy-faithful fallback backfillSnapshotIds uses. When the snapshot
       DOES carry rids, a rid that does not resolve in it is genuinely ABSENT (a new
       row), NOT a positional coincidence: honour null-as-absent, or an add whose
       value happens to equal an unrelated issued row at that position has its mark
       wrongly dropped (Astra RID-IR-01). */
    const snapHasRids = rowsOf(snap.d).some((r: any) => r && r.rid)
    let live: any = null
    pend.forEach((k: any) => {
      if (isDeleteKey(k) || isMoveKey(k) || /^inp:/.test(String(k))) return   // inert marks — never field diffs
      /* the pending key is rid-anchored; resolve the SAME row's positional
         address INDEPENDENTLY in the live day and in the issued snapshot (a
         shared rid does NOT imply a shared position — after an edit-then-move
         the two differ, and a one-sided lookup would compare two different rows
         and drop a real mark, Astra RID-R3-02). */
      const livePk = posKey(k, DAYS)
      if (livePk == null) { delete SCHED.pending[k]; return }   // the row is gone from live entirely
      if (!live) live = dayKeys(DAYS[di], di)
      let issPk = posKey(k, snapArr)
      if (issPk == null && !snapHasRids) issPk = livePk         // legacy rid-less snapshot only → position-pair
      const lv = live.get(livePk), iv = issPk == null ? undefined : iss.get(issPk)
      /* the four-way table (Fable #2):
         - gone from BOTH documents → a phantom (an overflow/append raised then
           trimmed, owner's swap-and-swap-back) → drop;
         - live only  → a genuine add → keep;
         - issued only → a genuine clear of a surviving row (a who[] hole) → keep;
         - both, equal → back to the issued value → drop + restore the issued tint;
         - both, differ → a real change → keep. */
      if (lv === undefined && iv === undefined) { delete SCHED.pending[k]; return }
      if (iv === undefined) return
      if (lv === undefined) return
      if (lv === iv) {
        delete SCHED.pending[k]
        if (snap.c && snap.c[k] != null) SCHED.changes[k] = snap.c[k]
      }
    })
  })
}
