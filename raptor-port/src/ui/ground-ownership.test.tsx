// @vitest-environment jsdom
/* D4781, D4783, D4785, D4882 and D175. The model counts lines, not copies of rows. (Turned 1 Jan 27, his "Yes" to Question 8, changing D98 and D363: a load put
   the version's own list of inputs back, and took off one filed since. It leaves each as it stands, as a plan picked does.)
   Input                       None / one / two stale days, in any week, live or parked
   deleted, rejected or away    no line, by a plan picked or a version loaded too
   on Ground / Common           one line, named people / ALL or ALL AVAIL, on the same day on all sheets
   Accept                       the chosen day
   dates / time / people        saved and still covered: stay. Otherwise follow the start. A change of list is an arrival
   new filing or return         at its time
   publish / amend / withdraw   the working line stays. Compare with the issue now out, never a parked plan
   load / look / copy / pick    same line and number, order local to each sheet. A template leaves the inputs on, in the order they stand in (D5001)
   Undo / Redo / open week      restore the whole list / repeat it / change nothing
   A member edits the input only. Each squadron's sheets are its own. */
import { afterEach, beforeEach, expect, it } from 'vitest'
import { PID, signInAs, useMsqWorld } from '../test-support/msq-world'
import { amend, as, copyPlan, file, FRI, friday, live, load, meeting, plainDay, plan, plans, publish, remove, said, save, settle, two, type, useFriday, version, withdraw } from '../test-support/waiting-doors'
import { arrow, press, route } from '../test-support/waiting-kit'
import { DAYS } from '../engine/data'
import { dayDrafts, dayFromPlan } from '../engine/drafts'
import { onCommon } from '../engine/grouprows'
import { dayApproved, dayShownPendCount, daySnapOf } from '../engine/publish'
import { INPUTS, inputCoversDate } from '../engine/inputs'
import { dayIso } from '../engine/verid'
import { workedDays } from '../engine/weekctx'
import { CURWEEK } from '../engine/waves'
import { addDayTpl, DAYTPL_CFG } from '../engine/daytpl'
import { loadWeek } from '../state/store'
import { viewOfWeek, lineOn } from '../engine/overlay'
import { Whiteboard } from '../storage/whiteboard'
import { hydrate, wireRows, writeSeedRows } from '../state/persist'
import { setStoredRowProbe } from '../state/perms'
import { FRESHADD, setBoardDay, setPage } from '../state/view'
import { globalRedo, globalUndo } from '../undo/timeline'
import { accCtl } from './html'
import { pickDayTpl } from './board'

useMsqWorld()
useFriday()
const W = ['13/07/2026', '20/07/2026', '27/07/2026']
const WED = 2, THU = 3, MON2 = 7, MON3 = 14
const date = (n: number) => dayIso(W[Math.floor(n / 7)]!, n % 7)
const board = (di = FRI) => { setPage('editsched'); setBoardDay(di) }
const visit = async (n: number) => {
  const w = W[Math.floor(n / 7)]!
  if (String(CURWEEK) !== w) { loadWeek(w); await settle() }
  board(n % 7)
}
const days = () => W.flatMap(w => w === String(CURWEEK) ? DAYS as any[] : workedDays(w))
const own = (d: any, id: string) => (d.ground || []).filter((g: any) => g.src === id && !g.kept)
const order = (d = friday()) => d.ground.filter((g: any) => !onCommon(g)).map((g: any) => g.prog).join(' ')
const count = () => dayShownPendCount(FRI)
const span = (a: number, b = a) => save({ start: date(a), end: date(b) })
const line = async (di = FRI) => {
  board(di)
  press({ gradd: String(di) }); await settle()
  const prefix = 'gr:' + di + '.' + ((DAYS[di] as any).ground.length - 1)
  await type(prefix + '.prog', 'BASE'); await type(prefix + '.str', '11:00'); await type(prefix + '.end', '12:00')
}
const drag = async (di = FRI) => {
  board(di)
  const index = (s: string) => 'mv:g.' + di + '.' + (DAYS[di] as any).ground.findIndex((g: any) => g.prog === s)
  arrow(index('REVIEW'), index('BASE')); await settle()
}
const card = async (dest: 'g' | 'x' | 'u', n = FRI) => {
  await visit(n)
  const box = document.createElement('div')
  box.innerHTML = accCtl(n % 7, meeting())
  const b = box.querySelector<HTMLElement>('[data-acc="' + dest + '"]')
  expect(b, 'card ' + n + ' ' + dest + ' ' + box.textContent).toBeTruthy()
  document.body.append(box)
  try { route({ ...b!.dataset } as Record<string, string>) } finally { box.remove() }
  await settle()
}
const later = async (who = 'pike') => {
  await line(); await file([who]); await span(WED, FRI)
  await card('x'); await card('g'); await drag()
  expect(order()).toBe('BASE REVIEW')
}
const check = (id: string, want: number | null, why: string, common = false) => {
  const inp = (INPUTS as any[]).find(x => x.iid === id)
  const all = days(), found = all.flatMap((d, n) => own(d, id).map(() => n))
  expect(found, why).toEqual(want == null ? [] : [want])
  if (want != null) {
    const g = own(all[want], id)[0]
    expect(inputCoversDate(inp, all[want].dt), why).toBe(true)
    expect([onCommon(g), g.arr], why).toEqual([common, inp.came.t])
    expect(g.arr, why).not.toBe('new')
  }
  for (const p of dayDrafts(FRI)) if (p.d && String(p.id) !== live()) {
    const sheet = dayFromPlan(FRI, p.d, p).day
    expect(own(sheet, id), why + ' plan ' + p.id).toEqual(own(friday(), id))
  }
  if (dayApproved(FRI)) expect(count(), why + ' count vs To go out').toBe(said().length)
}
beforeEach(() => {
  plainDay()
  for (const d of DAYS as any[]) d.ground = []
  as('saber', 7); board()
})
afterEach(async () => { DAYTPL_CFG.splice(0); await visit(FRI) })

it('two old rows, a third day, ✕ and an amendment. No rejected line goes out or survives the plan switch', async () => {
  await line(); await file(['pike']); await drag(); const { a } = await two(); await publish()
  await span(THU); await line(THU); await span(WED); await span(WED, FRI)
  const id = meeting().iid
  check(id, WED, 'two older places')
  board(WED); press({ grdel: WED + '.' + (DAYS[WED] as any).ground.findIndex((g: any) => g.src === id) }); await settle()
  board(); expect(meeting().acc).toBe('r'); check(id, null, 'rejected')
  await plan(a); check(id, null, 'plan'); expect(await amend()).toBe(true)
  expect(own(daySnapOf(FRI, version()).d, id)).toEqual([])
  expect(count()).toBe(0)
})

it.each(['saber', 'kestrel'] as const)('%s loads an older issue onto a later day and undoes and redoes it', async who => {
  if (who === 'kestrel') { signInAs(who); board(); await settle(); friday().ground = [] }
  await later(who === 'saber' ? 'pike' : 'osp9')
  const id = meeting().iid, { a } = await two()
  await publish(); const original = version(); await card('x'); expect(await amend()).toBe(true)
  const issued = version()
  await type('gr:' + FRI + '.0.rmks', 'R'); expect(count()).toBe(1)
  await load(original); check(id, null, 'original'); expect([order(), count()]).toEqual(['BASE', 0])
  globalUndo(); await settle(); check(id, null, 'undo'); expect(count()).toBe(1)
  globalRedo(); await settle(); check(id, null, 'redo'); expect(count()).toBe(0)
  await plan(a); check(id, null, 'other plan'); expect(order()).toBe('BASE')
  expect(own(daySnapOf(FRI, issued).d, id)).toEqual([])
})

it('a rejection printed on Friday cannot veto a new arrival after acceptance elsewhere', async () => {
  await line(); await file(['pike']); await card('x'); await publish()
  const id = meeting().iid
  await span(THU); await card('g', THU); await span(FRI)
  check(id, FRI, 'back on Friday'); expect([order(), count()]).toEqual(['REVIEW BASE', 1])
  await visit(MON2); await visit(FRI); check(id, FRI, 'reopened')
})

it('the scheduler changes the kind of a rejected input on a published day. That is a new arrival', async () => {
  await line(); await file(['pike']); await card('x'); await publish()
  await save({ type: 'Other', goes: 'g' })
  expect(meeting().acc).not.toBe('r')
  check(meeting().iid, FRI, 'scheduler retype')
})

it('a load leaves a reaccepted line on, whatever the version had', async () => {
  await line(); await publish(); const v = version()
  await file(['pike']); expect(await amend()).toBe(true)
  await card('x'); await card('g'); expect(count()).toBe(0)
  await load(v); const id = meeting().iid
  check(id, FRI, 'loaded without it'); expect(count(), JSON.stringify(said())).toBe(0)
  await card('x'); expect(count()).toBe(1); await load(v); check(id, null, 'rejected, and loaded again'); expect(count()).toBe(1)
  await card('g'); check(id, FRI, 'accepted again'); expect(count()).toBe(0)
})

it('a member changes the rejected dates and kind. Only the scheduler brings the line back. A template cannot do it', async () => {
  await line(); const t = addDayTpl(FRI, 'Standard')!.id
  signInAs('ranger'); await file([PID.ranger]); const id = meeting().iid
  as('saber', 8); await drag(); await span(THU); await card('x', THU)
  signInAs('ranger'); await span(FRI); await save({ type: 'Other' })
  expect(meeting().acc).toBe('r'); check(id, null, 'member edit')
  as('saber', 9); expect(pickDayTpl(FRI, t)).toBe('applied'); await settle(); check(id, null, 'template')
  await save({ goes: 'g' }); check(id, FRI, 'Inputs page'); expect(order()).toBe('REVIEW BASE')
})

it('an Other put under Unavailable stays there as the version that had it on its later day is loaded', async () => {
  await later(); await save({ type: 'Other' }); await publish(); const v = version()
  await save({ goes: 'u' }); const id = meeting().iid; check(id, null, 'unavailable')
  await load(v); check(id, null, 'loaded'); expect([meeting().acc, order(), count()]).toEqual(['u', 'BASE', 1])
})

/* A small state machine with independent expected days. Every step ends back in the first week.
   The live row is a witness, never the source of the expected day. In particular a first-day
   filing with no day write follows its start. A saved line stays on a day still covered. */
const [from, to] = (process.env.OWNER_SEEDS || '1-3').split('-').map(Number) as [number, number]
it.each(Array.from({ length: to - from + 1 }, (_, i) => i + from))('D4882 ownership over three weeks, seed %i', async seed => {
  let s = Math.imul(seed, 2654435761) >>> 0
  const rand = (max: number) => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return Math.floor(s / 4294967296 * max) }
  const pick = <T,>(xs: T[]) => xs[rand(xs.length)]!
  const road: string[] = []
  await line()
  const tpl = addDayTpl(FRI, 'Weekday')!.id
  await file(['pike']); const id = meeting().iid
  await drag(); await two()
  if (rand(2)) await copyPlan()
  if (rand(2)) { expect(pickDayTpl(FRI, tpl)).toBe('applied'); await settle() }
  await publish()
  const original = version()
  // One meeting and one typed row. Check against what was issued independently of the pending list.
  const face = (d: any) => d.ground.map((g: any) => JSON.stringify([g.rid, g.prog, g.who, g.str, g.end, g.rmks]))
  const out = face(friday())
  let at: number | null = FRI, start = FRI, end = FRI, common = false, saved = true
  const see = (act: string) => {
    road.push(act)
    check(id, at, road.join(' / '), common)
    if (String(CURWEEK) === W[0] && version() === original) {
      if (at !== FRI) expect(count(), road.join(' / ')).toBeGreaterThan(0)
      if (at === FRI && !common && start === FRI && end === FRI) {
        const now = face(friday())
        if ([...out].sort().join() === [...now].sort().join()) expect(count(), road.join(' / ')).toBe(out.join() === now.join() ? 0 : 1)
      }
    }
  }
  see('published'); expect(count()).toBe(0)
  const dates = async (a: number, b: number) => {
    if (start === a && end === b) return
    const t = meeting().came?.t, was = at
    await span(a, b)
    if (at != null && !(saved && a <= at && at <= b)) at = a
    if (was !== at) saved = false
    start = a; end = b
    see('dates ' + a + '-' + b)
    if (at != null) expect(meeting().came?.t === t, road.join(' / ')).toBe(at === was)
  }
  const reject = async () => {
    await visit(at!)
    if (rand(2) && !common) {
      const di = at! % 7, ri = (DAYS[di] as any).ground.findIndex((x: any) => x.src === id && !x.kept)
      press({ grdel: di + '.' + ri }); await settle()
    } else await card('x', at!)
    await visit(FRI)
    expect(meeting().acc).toBe('r')
    at = null; saved = false; see('reject')
  }
  const acceptAt = async (n: number) => {
    FRESHADD.clear(); await card('g', n); expect(meeting().acc).toBe('g')
    const g = own(DAYS[n % 7], id)[0]
    expect(FRESHADD.has('gr:' + (n % 7) + '.' + g.rid + '.prog'), 'ring ' + road.join(' / ')).toBe(true)
    await visit(FRI); at = n; saved = true; see('accept ' + n)
  }
  const switchPlan = async () => {
    const other = pick(plans().filter(p => p !== live()))
    await plan(other); expect(live()).toBe(other)
    if (at === FRI) saved = true
    see('plan ' + other)
  }
  const travel = async () => {
    const before = [order(), count()]
    await visit(pick([MON2, MON3])); see('open week')
    await visit(FRI); see('home'); expect([order(), count()]).toEqual(before)
  }
  /* Leave one or two saved rows before rejecting. Vary the intervening weeks and steps. */
  const first = pick([WED, THU])
  if (rand(2)) {
    await dates(MON2, MON2); await reject(); await acceptAt(MON2)
  }
  await dates(first, first)
  if (rand(2)) await dates(first, pick([FRI, MON2, MON3]))
  if (rand(2)) await travel()
  await reject()
  await dates(first, FRI)
  if (rand(2)) await switchPlan()
  if (rand(2)) await travel()
  await acceptAt(pick([first, FRI]))
  for (let i = 0; i < 32; i++) {
    board()
    const act = rand(16)
    if (act < 4 && !common) {
      const a = pick([WED, THU, FRI, MON2, MON3])
      await dates(a, a < FRI && rand(2) ? FRI : a)
    } else if (act < 6) {
      if (at == null) await acceptAt(pick([start, end]))
      else await reject()
    } else if (act === 6) await switchPlan()
    else if (act === 7) await travel()
    else if (act === 8 && at === FRI && !common) {
      await drag(); saved = true; see('drag')
    } else if (act === 9 && start === end && at != null) {
      await save({}, 'Review', [common ? 'pike' : pick(['all', 'allavail'])])
      common = !common; saved = false; see(common ? 'common' : 'ground')
    } else if (act === 10 && !common) {
      const before = [order(), count()]
      await remove(); check(id, null, 'deleted'); expect(meeting()).toBeUndefined()
      globalUndo(); await settle(); see('undo deletion'); expect([order(), count()]).toEqual(before)
      globalRedo(); await settle(); check(id, null, 'redo deletion')
      globalUndo(); await settle(); see('restore'); expect([order(), count()]).toEqual(before)
    } else if (act === 11 && start <= FRI && end === FRI && at == null) {
      await load(original); see('load version')
    } else if (act === 12 && !common && at === FRI && start === FRI) {
      await save({ type: 'Other', goes: 'u' }); check(id, null, 'Other away')
      await save({ type: 'Meeting', goes: 'g' }); saved = false; see('back')
    } else if (act === 13 && at === FRI && !common) {
      const before = order(); press({ sortsec: 'g.' + FRI }); await settle()
      if (order() !== before) saved = true
      see('sort')
    } else if (act === 14 && at === FRI && count()) {
      expect(await amend()).toBe(true); see('amend'); saved = true; expect(count()).toBe(0)
      expect(await withdraw()).toBe(true); see('unpublish amendment')
    } else {
      const before = order(), t = meeting().came?.t
      await save({ sTime: pick(['08:00', '09:00', '14:00']), eTime: '15:00' })
      see('time'); expect([order(), meeting().came?.t]).toEqual([before, t])
    }
  }
}, 120_000)

it('a load of a version without it leaves it on, nothing waiting. Moving it away and back is a fresh arrival', async () => {
  await line(); await publish(); const v = version()
  await file(['pike']); const id = meeting().iid
  expect(await amend()).toBe(true)
  await load(v); check(id, FRI, 'on'); expect(count()).toBe(0)
  await span(THU); await span(FRI); check(id, FRI, 'back'); expect(order()).toBe('REVIEW BASE')
})

it('a load of a version without its row, through Undo and Redo and storage: it is on throughout, at its time once loaded', async () => {
  const wb = new Whiteboard()
  wireRows(wb); writeSeedRows(wb)
  try {
    await line(); await publish(); const v = version()
    await file(['pike']); const id = meeting().iid
    expect(await amend()).toBe(true)
    await card('x'); await card('g'); await drag()
    await load(v); check(id, FRI, 'on'); expect(order()).toBe('REVIEW BASE')
    globalUndo(); await settle(); expect(order()).toBe('BASE REVIEW')
    globalRedo(); await settle(); check(id, FRI, 'redo'); expect(order()).toBe('REVIEW BASE')
    await visit(MON2); hydrate(wb); await visit(FRI); check(id, FRI, 'storage'); expect(order()).toBe('REVIEW BASE')
    await save({ sTime: '08:00' }); check(id, FRI, 'time')
    await card('x'); await card('g'); check(id, FRI, 'accepted'); expect(order()).toBe('REVIEW BASE')
  } finally { setStoredRowProbe(null) }
})

it('the reader of saved days never pairs a rejection even with an unnumbered row', async () => {
  await file(['pike'])
  const copy = structuredClone(DAYS) as any[], row = copy[FRI].ground.find((r: any) => r.src === meeting().iid)
  delete row.arr
  await card('x')
  expect(lineOn(copy, meeting().iid, meeting())).toBe(false)
  viewOfWeek(String(CURWEEK), copy, { loaded: true, issued: () => null })
  expect(own(copy[FRI], meeting().iid)).toEqual([])
})

it('a load cannot take a line that stands unsaved in another week', async () => {
  await line(); await file(['pike']); await publish()
  const v = version(), id = meeting().iid, earlier = () => own(workedDays('06/07/2026')[4], id).length
  await save({ start: '2026-07-10', end: '2026-07-10' }); await save({ start: '2026-07-10', end: date(FRI) })
  expect([earlier(), own(friday(), id).length]).toEqual([1, 0])
  await type('gr:4.0.rmks', 'R'); await load(v)
  expect([earlier(), own(friday(), id).length]).toEqual([1, 0])
})


it('the version now out is one it was rejected for. Accepted since, loading that version leaves it on, waiting', async () => {
  await line(); await publish(); const original = version()
  await file(['pike']); const id = meeting().iid
  expect(await amend()).toBe(true)
  await card('x'); await load(original); expect(await amend()).toBe(true)
  const off = version()
  await card('g'); check(id, FRI, 'accepted')
  await load(off); check(id, FRI, 'loaded'); expect(count()).toBe(1)
})

it('a version from before a later-day line does not move it to Wednesday, and takes it off no day', async () => {
  await line(); await publish(); const before = version()
  await file(['pike']); await span(WED, FRI); await card('x', WED); await card('g')
  const id = meeting().iid
  expect(await amend()).toBe(true)
  await load(before); check(id, FRI, 'on Friday still')
  await card('x'); await card('g', THU); check(id, THU, 'accepted on Thursday')
})

it('a template changes the list around a later-day line and leaves it on the chosen day', async () => {
  await line(); const t = addDayTpl(FRI, 'Standard')!.id
  await file(['pike']); await span(WED, FRI); await card('x', WED); await card('g'); await drag()
  const id = meeting().iid, { a } = await two()
  expect(pickDayTpl(FRI, t)).toBe('applied'); await settle()
  check(id, FRI, 'template'); expect(order()).toBe('REVIEW BASE')
  await plan(a); check(id, FRI, 'other sheet'); expect(order()).toBe('BASE REVIEW')
})

it('a version without the line loaded, then the one with it: on throughout, and the second puts its place back', async () => {
  await line(); await publish(); const before = version()
  await file(['pike']); const id = meeting().iid
  await drag(); expect(await amend()).toBe(true); const withIt = version()
  await load(before); check(id, FRI, 'on'); expect([order(), count()]).toEqual(['REVIEW BASE', 1])
  await load(withIt); check(id, FRI, 'its place back'); expect([order(), count()]).toEqual(['BASE REVIEW', 0])
})


it('a scheduler who gives a rejected input another kind brings it back, on a published day too (D4781, D1399)', async () => {
  await line(); await file(['pike']); await card('x'); await publish()
  const id = meeting().iid
  await save({ type: 'Training' })
  expect(meeting().acc).toBe('g')
  check(id, FRI, 'back by its new kind'); expect([order(), count()]).toEqual(['REVIEW BASE', 1])
  await amend(); check(id, FRI, 'and it goes out'); expect(count()).toBe(0)
})
