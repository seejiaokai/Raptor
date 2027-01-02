// @vitest-environment jsdom
/* HOW A CURE OF "WHERE AN INPUT'S ROW STANDS" COULD FAIL (D4882, D4785, D4781, D98; the check of a redesign under D4870). Step two: written after
   the design was read, for what the first forty do not press. By the app's own controls. */
import { beforeEach, describe, expect, it } from 'vitest'
import { PID, signInAs, useMsqWorld } from '../test-support/msq-world'
import { accept, amend, as, copyPlan, file, FRI, friday, live, load, meeting, moveTo, plainDay, plan, plans, publish, remove, said, save, settle, two, type, useFriday, version, withdraw } from '../test-support/waiting-doors'
import { arrow, press, route } from '../test-support/waiting-kit'
import { addDayTpl, DAYTPL_CFG } from '../engine/daytpl'
import { dayDrafts, dayFromPlan, draftDelete } from '../engine/drafts'
import { DAYS } from '../engine/data'
import { weekDates } from '../engine/editlog'
import { idsOf, inputAtIso, INPUTS, isPlaceholderInput, placeOf } from '../engine/inputs'
import { drawnGround } from '../engine/order'
import { whoId } from '../engine/people'
import { dayApproved, dayShownPendCount, signShown } from '../engine/publish'
import { CURWEEK } from '../engine/waves'
import { deletePerson } from '../state/person-delete'
import { loadWeek } from '../state/store'
import { _timelineEntries, globalRedo, globalUndo } from '../undo/timeline'
import { pickDayTpl } from './board'
import { commitChipMove } from './caldrag'
import { commitInput, draftOf, setInpField } from './inputedit'
import { rowMark, rowMove, rowPut, rowTake } from './reqdoor'
import { writeSign } from './oilsign'
import { reqRowText } from './reqrow'
import { accCtl } from './html'
import { takeMeOutOf } from './shareddelete-model'
import { postOut, postOutProblem } from '../leavewar/sync'
import { schedWriteValue } from '../state/sched-commit'
import { SCHED_TYPES } from '../state/sched-commit'

useMsqWorld(); useFriday()
const rowsOn = (di: number) => drawnGround(DAYS[di]).map(x => x.row.prog).join(' ')
const rows = (d: any = friday()) => drawnGround(d).map(x => x.row.prog).join(' ')
const at = (p: string) => friday().ground.findIndex((g: any) => g.prog === p)
const look = (id: string) => rows(dayFromPlan(FRI, dayDrafts(FRI).find((x: any) => String(x.id) === id)!.d, { id }).day)
const count = () => (dayApproved(FRI) ? dayShownPendCount(FRI) : 0)
const order = () => said().filter(l => /order changed/i.test(`${l.where} ${l.what}`)).map(l => l.who).join()
const see = (names: string, n: number, who = '') => expect([rows(), count(), order()]).toEqual([names, n, who])
const drag = async (p: string, q: string) => { arrow(`mv:g.${FRI}.${at(p)}`, `mv:g.${FRI}.${at(q)}`); await settle() }
const sort = async () => { press({ sortsec: `g.${FRI}` }); await settle() }
const undo = async () => { globalUndo(); await settle() }, redo = async () => { globalRedo(); await settle() }
const line = async (p: string, t = '09:00') => { press({ gradd: String(FRI) }); await settle(); const i = friday().ground.length - 1; await type(`gr:${FRI}.${i}.prog`, p); if (t) await type(`gr:${FRI}.${i}.str`, t); await type(`gr:${FRI}.${i}.end`, '16:00') }
const del = async (p: string) => { press({ grdel: `${FRI}.${at(p)}` }); await settle() }
const retime = (t: string, title = 'Review') => save({ sTime: t, eTime: `${String(+t.slice(0, 2) + 1).padStart(2, '0')}:00` }, title)
const own = async (t: string, p = 'REVIEW') => { expect(reqRowText(`gr:${FRI}.${at(p)}.str`, t)).toBe('saved'); await settle() }
const iso = (d: number) => weekDates(CURWEEK)[d]!
const fileAt = async (who: string[], title: string, t: string, day: number | string = FRI, till?: number) => {
  const s = +t.slice(0, 2) * 60 + +t.slice(3), draft = draftOf({ person: who[0], type: 'Meeting', title, date: 'Jul 17', yr: 2026, allday: false, s, e: s + 60, remarks: '' })
  const start = typeof day === 'string' ? day : iso(day)
  expect(commitInput(null, { ...draft, start, end: till == null ? start : iso(till) } as any, who)).toBe(true); await settle()
}
/* the place of a person on an input's row; on and off it by the row's own doors */
const place = (p: string, man: string) => { const r = friday().ground[at(p)]; return String(whoId(r.who)) === man ? `g:${FRI}.${at(p)}` : `g:${FRI}.${at(p)}.x${(r.more || []).findIndex((v: any) => String(whoId(v)) === man)}` }
const on = async (p: string, man: string) => { expect(rowPut(`g:${FRI}.${at(p)}.+`, man)).toBe('done'); await settle() }
const off = async (p: string, man: string) => { expect(rowTake(place(p, man))).toBe('done'); await settle() }
const again = async () => { const v = String(CURWEEK); loadWeek('20/07/2026'); await settle(); loadWeek(v); await settle() }
let clock = 0
const by = (who: 'saber' | 'hunter') => { clock += 5; as(who, 8 + Math.floor(clock / 60), clock % 60) }
beforeEach(() => { plainDay(); friday().ground = []; clock = 0; as('saber', 7); DAYTPL_CFG.splice(0) })
/** new times one after another, a reload between or not: the list stays `want` */
const stays = async (want: string, title: string) => { for (const t of ['14:00', '07:00', '12:00']) { await retime(t, title); expect(rows(), t).toBe(want); await again(); expect(rows(), t + ', reloaded').toBe(want) } }

const base = async () => { await line('STORES', '08:00'); await line('BRIEF', '10:00') }

/* the meeting's own button, by the input itself (two may read alike) */
const acc = async (r: any, dest: 'g' | 'u' | 'x') => { const box = document.createElement('div'); box.innerHTML = accCtl(FRI, r); const b = box.querySelector(`[data-acc="${dest}"]`) as HTMLElement; expect(b, dest).toBeTruthy(); document.body.append(box); try { route({ ...b.dataset } as Record<string, string>) } finally { box.remove() } await settle() }
const sign = async () => { for (const r of ['cur', 'sked', 'plan', 'appr']) writeSign(FRI, r, PID.saber); await settle() }
const thu = (t = 'Review') => moveTo(FRI - 1, t), fri = (t = 'Review') => moveTo(FRI, t)
const withTimes = () => drawnGround(friday()).map(x => `${x.row.prog} ${x.row.str}`).join(', ')
/** Plan A and Plan B; Review was filed on `first`, left it for Thursday before anybody saved the day, came back while the other was in use, and `first` is picked again */
const leftover = async () => { const { a, b } = await two(); await file(['pike']); await thu(); await plan(a); await fri(); await plan(b); expect(rows()).toBe('STORES REVIEW BRIEF'); return { a, b } }

describe('F. a visit left over on another plan', () => {
  it('F1 rejected, a drag and Auto sort that move lines, accepted at 14:00: at its time', async () => {
    await base(); await leftover(); await retime('14:00'); expect(rows()).toBe('STORES REVIEW BRIEF'); await accept('x'); await drag('BRIEF', 'STORES'); await sort(); expect(rows()).toBe('STORES BRIEF'); await accept('g'); expect(rows()).toBe('STORES BRIEF REVIEW')
  })
  it('F1b the same with no such detour first', async () => {
    await base(); await two(); await file(['pike']); await retime('14:00'); await accept('x'); await drag('BRIEF', 'STORES'); await sort(); await accept('g'); expect(rows()).toBe('STORES BRIEF REVIEW')
  })
  it('F2 a day template put on that plan: in the order the inputs stood in there (D5001)', async () => {
    await line('STORES', '08:00'); const t = addDayTpl(FRI, 'Usual')!.id; await fileAt(['badger'], 'Lunch', '08:30'); await fileAt(['badger'], 'Drill', '10:00'); const { a, b } = await two(); await file(['pike']); await thu(); await plan(a); await fri(); await plan(b); expect(rows()).toBe('STORES LUNCH REVIEW DRILL')
    await retime('14:00'); expect(pickDayTpl(FRI, t)).toBe('applied'); await settle(); expect(rows()).toBe('STORES LUNCH REVIEW DRILL')
  })
  it('F3 a published day, ORIG loaded onto that plan: at the time it has now', async () => {
    await base(); await publish(); const v = version(); await leftover(); await retime('14:00'); await load(v); expect(rows()).toBe('STORES BRIEF REVIEW')
  })
  it('F3b the same with no such detour first', async () => {
    await base(); await publish(); const v = version(); await two(); await file(['pike']); await retime('14:00'); await load(v); expect(rows()).toBe('STORES BRIEF REVIEW')
  })
  it('F4 rejected at 14:00 after such a visit at 09:00, Lunch filed at 11:00, accepted: 11:00 over 14:00', async () => {
    await line('STORES', '08:00'); await line('BRIEF', '16:00'); await leftover(); await retime('14:00'); await accept('x'); await fileAt(['badger'], 'Lunch', '11:00'); await accept('g'); expect(rows()).toBe('STORES LUNCH REVIEW BRIEF')
  })
  it('F4b the same with no such detour first', async () => {
    await line('STORES', '08:00'); await line('BRIEF', '16:00'); await two(); await file(['pike']); await retime('14:00'); await accept('x'); await fileAt(['badger'], 'Lunch', '11:00'); await accept('g'); expect(rows()).toBe('STORES LUNCH REVIEW BRIEF')
  })
  it('F4c the row saved on both plans first: away on B, back on A, B picked, given 14:00, rejected, Lunch filed at 11:00, accepted: 11:00 over 14:00', async () => {
    await line('STORES', '08:00'); await line('BRIEF', '16:00'); await file(['pike']); const { a, b } = await two(); await thu(); await plan(a); await fri(); await plan(b); expect(rows()).toBe('STORES REVIEW BRIEF'); await retime('14:00'); await accept('x'); await fileAt(['badger'], 'Lunch', '11:00'); await accept('g'); expect(rows()).toBe('STORES LUNCH REVIEW BRIEF')
  })
  it('F4d F4c on a published day, by a second hand: Lunch and Review stand in time order as they go out', async () => {
    await line('STORES', '08:00'); await line('BRIEF', '16:00'); await file(['pike']); await publish(); by('hunter'); const { a, b } = await two(); await thu(); await plan(a); await fri(); await plan(b); await retime('14:00'); await accept('x'); await fileAt(['badger'], 'Lunch', '11:00'); await accept('g'); expect(await amend()).toBe(true); expect(rows()).toBe('STORES LUNCH REVIEW BRIEF')
  })
  it('F5 left before there were plans, back on the copy, the other plan deleted: rejected, Auto sort, accepted: at its time', async () => {
    await base(); await file(['pike']); await thu(); const { a } = await two(); await fri(); await retime('14:00'); expect(schedWriteValue(SCHED_TYPES.draftDelete, () => draftDelete(FRI, a))).toBeTruthy(); await settle(); expect(plans().length).toBeLessThan(2)
    await accept('x'); await drag('BRIEF', 'STORES'); await sort(); await accept('g'); expect(rows()).toBe('STORES BRIEF REVIEW')
  })
  it('F6 three plans: left on each in turn, back on the third at 07:00, given 12:00; then each picked: on every one where its 07:00 put it, by that plan\'s own lines (D5000); no new time moves it', async () => {
    await base(); const { a, b } = await two(); await file(['pike']); await thu(); const c = await copyPlan(); await drag('BRIEF', 'STORES'); await fri(); expect(rows()).toBe('BRIEF STORES REVIEW'); await retime('14:00'); await thu(); await plan(a); await retime('07:00'); await fri(); const onA = rows(); await retime('12:00'); expect(rows()).toBe(onA)
    expect(onA).toBe('REVIEW STORES BRIEF'); expect(look(b)).toBe('REVIEW STORES BRIEF'); expect(look(c)).toBe('REVIEW BRIEF STORES'); await plan(b); expect(rows()).toBe('REVIEW STORES BRIEF'); await plan(c); expect(rows()).toBe('REVIEW BRIEF STORES'); await plan(a); expect(rows()).toBe(onA); await again(); expect(rows()).toBe(onA)
  })
  it('F7 a published day: away on Plan B, back on Plan A, B picked, all as it went out: nothing waits on either, the four names stand', async () => {
    await base(); await file(['pike']); await publish(); await sign(); const signed = JSON.stringify(signShown(FRI)), { a, b } = await two(); await thu(); await plan(a); await fri(); await sign(); see('STORES REVIEW BRIEF', 0); await plan(b); see('STORES REVIEW BRIEF', 0); await again(); see('STORES REVIEW BRIEF', 0); await plan(a); expect([rows(), count(), JSON.stringify(signShown(FRI))]).toEqual(['STORES REVIEW BRIEF', 0, signed])
  })
})

describe('G. departures, returns, Undo', () => {
  it('G1 filed, away, sorted, back, re-timed, ALL AVAIL, named, away: every step Undone and Redone as it was, a reload in the middle', async () => {
    await base(); await line('LAST', '15:00'); const seen = [rows()], step = async (f: () => Promise<unknown>) => { await f(); seen.push(rows()) }
    for (const f of [() => file(['pike']), () => thu(), () => drag('LAST', 'STORES'), () => sort(), () => fri(), () => retime('14:00'), () => save({}, 'Review', ['allavail']), () => save({}, 'Review', ['badger']), () => thu(), () => fri()]) await step(f)
    expect(seen.slice(5)).toEqual(['STORES REVIEW BRIEF LAST', 'STORES REVIEW BRIEF LAST', 'STORES BRIEF LAST', 'STORES BRIEF REVIEW LAST', 'STORES BRIEF LAST', 'STORES BRIEF REVIEW LAST'])
    for (let i = seen.length - 2; i >= 0; i--) { await undo(); expect(rows(), `undo to ${i}`).toBe(seen[i]) } for (let i = 1; i < seen.length; i++) { await redo(); expect(rows(), `redo to ${i}`).toBe(seen[i]) }
    await again(); expect(rows()).toBe(seen.at(-1))
  })
  it('G2 away, Undone, then given a new time; away again, back: at the new time', async () => { await base(); await file(['pike']); await thu(); await undo(); await retime('14:00'); expect(rows()).toBe('STORES REVIEW BRIEF'); await thu(); await fri(); await again(); expect(rows()).toBe('STORES BRIEF REVIEW') })
  it('G3 a member: files, re-times, away, back, takes himself out of a shared one; the scheduler finds the first at the time it came back with, the other where it was', async () => {
    await base(); await fileAt([PID.ranger, 'pike'], 'Drill', '09:30'); await publish(); signInAs('ranger'); await fileAt([PID.ranger], 'Review', '09:00'); await retime('14:00'); await thu(); await retime('07:00'); await fri(); expect(takeMeOutOf(meeting('Drill'))).toBe(true); await settle()
    as('saber', 9); expect(rows()).toBe('REVIEW STORES DRILL BRIEF'); await again(); expect(rows()).toBe('REVIEW STORES DRILL BRIEF')
  })
  it('G4 a member takes himself out of one that came back from Thursday, and Undoes it', async () => {
    await base(); await fileAt([PID.ranger, 'pike'], 'Drill', '09:30'); await thu('Drill'); await fri('Drill'); await thu('Drill'); signInAs('ranger'); expect(takeMeOutOf(meeting('Drill'))).toBe(true); await settle(); await undo(); expect(meeting('Drill').people).toHaveLength(2); as('saber', 9); await fri('Drill'); expect(rows()).toBe('STORES DRILL BRIEF')
  })
  it('G5 posted out: one of its two people, and the only person of another', async () => {
    await base(); await file(['pike', PID.ranger]); await fileAt([PID.ranger], 'Lunch', '09:30'); await thu(); await fri(); await retime('14:00'); expect(rows()).toBe('STORES REVIEW LUNCH BRIEF'); expect(postOutProblem(PID.ranger, 'overseas')).toBeNull(); expect(postOut(PID.ranger, iso(FRI - 2), 'overseas')).toBe(true); await settle(); expect(rows().replace(' LUNCH', '')).toBe('STORES REVIEW BRIEF'); const was = rows(); await retime('07:00'); expect(rows()).toBe(was); await again(); expect(rows()).toBe(was)
  })
  it('G6 under Unavailable, one of its two given hours of his own there; both accepted: each at its time', async () => {
    await base(); await line('LAST', '15:00'); await file(['pike', 'badger']); await save({ type: 'Other' }); await drag('REVIEW', 'BRIEF'); expect(rows()).toBe('STORES BRIEF REVIEW LAST'); await accept('x'); await accept('u')
    const first = meeting(), n = (INPUTS as any[]).length; expect(setInpField(first, 'str', '09:30', 'badger')).toBe(true); await settle(); expect((INPUTS as any[]).length).toBe(n + 1)
    const his = (INPUTS as any[]).find(r => r !== meeting() && r.type === 'Other' && idsOf(r).map(String).join() === 'badger'), rest = (INPUTS as any[]).find(r => r.type === 'Other' && idsOf(r).map(String).join() === 'pike'); expect([!!his, !!rest]).toEqual([true, true])
    await acc(rest, 'x'); await acc(rest, 'g'); expect(withTimes()).toBe('STORES 08:00, REVIEW 09:00, BRIEF 10:00, LAST 15:00'); await acc(his, 'x'); await acc(his, 'g'); const both = withTimes(); expect(both).toBe('STORES 08:00, REVIEW 09:00, REVIEW 09:30, BRIEF 10:00, LAST 15:00'); await again(); expect(withTimes()).toBe(both)
  })
  it('G7 taken off Unavailable after an Auto sort: at its time, then stays', async () => {
    await base(); await file(['pike']); await save({ type: 'Other' }); await drag('REVIEW', 'BRIEF'); await save({ goes: 'u' }); await drag('BRIEF', 'STORES'); await sort(); await save({ goes: 'g' }); expect(rows()).toBe('STORES REVIEW BRIEF'); await stays('STORES REVIEW BRIEF', 'Review')
  })
  it('G8 off for long: away, the day changed all over and out as an amendment, unpublished, reloaded; back: by the lines that are left', async () => {
    await base(); await file(['pike']); await publish(); await thu(); await line('KIT', '12:00'); await drag('KIT', 'STORES'); expect(await amend()).toBe(true); await del('STORES'); expect(await amend()).toBe(true); await withdraw(); await again(); expect(rows()).toBe('KIT BRIEF'); await fri(); expect(rows()).toBe('REVIEW KIT BRIEF'); await stays('REVIEW KIT BRIEF', 'Review')
  })
})

describe('H. what is kept on the input shows nowhere', () => {
  it('H1 away and back on a published day: nothing waits, no History line but the two moves, only that input written', async () => {
    await base(); await file(['pike']); await fileAt(['badger'], 'Lunch', '09:30'); await publish(); await sign(); const signed = JSON.stringify(signShown(FRI)); by('hunter'); await thu(); const one = _timelineEntries().at(-1)!.forward.filter((c: any) => c.collection === 'inputs').map((c: any) => String(c.id)); expect(one).toEqual([String(meeting().iid)]); await fri()
    expect([count(), order(), said().length, JSON.stringify(signShown(FRI))]).toEqual([0, '', 0, signed])
  })
  it('H2 moved through the days of two weeks, and back: once, at its time, and on no other day', async () => {
    await base(); await file(['pike']); const days = weekDates(CURWEEK), all = [...days, ...days.map(d => { const x = new Date(d + 'T00:00:00Z'); x.setUTCDate(x.getUTCDate() + 7); return x.toISOString().slice(0, 10) })]
    for (const d of all) if (d !== all[FRI]) await save({ start: d, end: d }); await fri(); expect(rows()).toBe('STORES REVIEW BRIEF'); expect(DAYS.flatMap((_, i) => (rowsOn(i).includes('REVIEW') ? [i] : []))).toEqual([FRI])
  })
})

/* ANY ROAD. Every act but a drag, a sort, a pick or a version leaves the lines that stay in the order they had, and a template the inputs (D5001), its own lines in theirs; one that comes on, the first time or
   again, goes to the gap where the fewest of the lines that show are against it, of equal gaps the lowest (D4882, written out here afresh); a reload, and an Undo then a Redo, change nothing; the look at a plan is what the pick puts down. */
describe('R. any road', () => {
  const [from, to] = (process.env.ORDER_SEEDS || '1-6').split('-').map(Number) as [number, number]
  const rand = (seed: number) => { let s = seed * 2654435761 % 4294967296; return (n: number) => { s = (s * 1664525 + 1013904223) % 4294967296; return Math.floor(s / 4294967296 * n) } }
  it.each(Array.from({ length: to - from + 1 }, (_, i) => from + i))('seed %i', async seed => {
    const r = rand(seed), pick = <T,>(l: T[]): T => l[r(l.length)]!, T = ['Review', 'Lunch', 'Safety'], TIMES = ['07:00', '08:30', '09:00', '09:30', '11:00', '14:00'], log: string[] = []
    await base(); const out = !!r(2), tpl = addDayTpl(FRI, 'Usual')!.id; if (out) await publish(); if (r(3)) await two()
    const list = () => rows().split(' ').filter(Boolean), sortable = () => list().length > 1
    /* the ruling: by start; at one start typed lines first, then inputs as filed. `filed`: the turn each was typed or filed in */
    type L = { n: string; t: string; input: boolean; k: number }
    const filed = new Map([['STORES', 1], ['BRIEF', 2]]), lines = (): L[] => drawnGround(friday()).map(({ row: g }: any) => ({ n: g.prog, t: String(g.str).replace(':', ''), input: !!g.src, k: filed.get(g.prog)! }))
    const before = (a: L, b: L) => a.t < b.t || (a.t === b.t && (a.input !== b.input ? b.input : a.k < b.k))
    const comes = (on: L[], x: L) => { const others = on.filter(y => y.n !== x.n); let best = 0, least = Infinity; for (let n = 0; n <= others.length; n++) { const bad = others.filter((y, j) => (j < n ? before(x, y) : before(y, x))).length; if (bad <= least) { least = bad; best = n } } others.splice(best, 0, x); return others.map(y => y.n) }
    for (let n = 0; n < 22; n++) {
      const was = list(), stood = lines(), t = pick(T), m = meeting(t), onFri = m && String(m.date) === 'Jul 17', common = m && idsOf(m).map(String).includes('allavail'), P = t.toUpperCase()
      let free = false, act = r(14), said = ''
      if (act < 3 && !m) { said = `file ${t}`; filed.set(P, filed.size + 1); await fileAt([pick(['pike', 'badger', 'allavail'])], t, pick(TIMES)) }
      else if (act < 3 && m) { said = `retime ${t}`; await retime(pick(TIMES), t); expect(list(), [...log, said].join(' > ')).toEqual(was) }
      else if (act < 6 && m && m.acc !== 'r') { said = onFri ? `${t} to Thu` : `${t} to Fri`; await moveTo(onFri ? FRI - 1 : FRI, t) }
      else if (act === 6 && m && m.acc !== 'r') { said = common ? `name ${t}` : `ALL AVAIL ${t}`; await save({}, t, [common ? 'pike' : 'allavail']) }
      else if (act === 7 && m && onFri) { said = m.acc === 'r' ? `accept ${t}` : `reject ${t}`; await accept(m.acc === 'r' ? 'g' : 'x', t) }
      else if (act === 8 && sortable()) { const x = pick(was), y = pick(was.filter(i => i !== x)); said = `drag ${x} on ${y}`; await drag(x, y); free = true; expect(list().filter(i => i !== x), [...log, said].join(' > ')).toEqual(was.filter(i => i !== x)) }
      else if (act === 9) { said = 'sort'; await sort(); free = true }
      else if (act === 10 && plans().length) { const p = pick(plans()); said = `pick ${p}`; const seen = look(p); if (p !== live()) { await plan(p); expect(rows(), [...log, said].join(' > ')).toBe(seen) } free = true }
      else if (act === 11 && onFri && !common && m.acc !== 'r' && was.includes(P)) { said = `${t} off and on`; if (r(2)) { await accept('x', t); await accept('g', t) } else { await thu(t); await fri(t) } expect(list(), [...log, said].join(' > ')).toEqual(comes(stood, lines().find(x => x.n === P)!)) }
      else if (act === 13 && !out) {
        said = 'template'; const inputs = (l: L[]) => l.filter(x => x.input).map(x => x.n); expect(pickDayTpl(FRI, tpl)).toBe('applied'); await settle(); free = true
        expect(inputs(lines()), [...log, said].join(' > ')).toEqual(inputs(stood)); expect(lines().filter(x => !x.input).map(x => x.n), [...log, said].join(' > ')).toEqual(['STORES', 'BRIEF'])
      }
      else if (act === 12) { said = 'remark'; if (at('BRIEF') >= 0) await type(`gr:${FRI}.${at('BRIEF')}.rmks`, `R${n}`) }
      else continue
      log.push(said); const now = list(), W = log.join(' > ')
      if (!free && act !== 11) expect(now.filter(x => was.includes(x)), W).toEqual(was.filter(x => now.includes(x)))
      if (!free && now.includes(P) && !was.includes(P)) expect(now, `${W} : where it comes`).toEqual(comes(stood, lines().find(x => x.n === P)!))
      if (r(3) === 0) { await undo(); await redo(); expect(list(), W + ' : undo, redo').toEqual(now) }
      if (r(4) === 0) { await again(); expect(list(), W + ' : reload').toEqual(now) }
    }
  }, 60_000)
})

it('S. what the pass over the inputs costs on a plain edit, with 1,000 of them', async () => {
  await base(); await file(['pike']); const r = meeting(), many = Array.from({ length: 1000 }, (_, i) => ({ ...r, iid: `x${i}` })), t0 = performance.now()
  for (let k = 0; k < 10; k++) for (const x of many) for (let j = 0; j < 2; j++) if (placeOf(x) === 'g' && !isPlaceholderInput(x)) inputAtIso(x.date, x.yr)
  const ms = (performance.now() - t0) / 10; expect(ms, `${ms} ms`).toBeLessThan(10); if (process.env.SHOW) throw new Error(`${ms.toFixed(2)} ms a command`)
})
