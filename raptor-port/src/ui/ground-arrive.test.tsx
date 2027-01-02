// @vitest-environment jsdom
/* D4882: AN INPUT THAT COMES ONTO THE GROUND PROGRAMME, THE FIRST TIME OR AGAIN, GOES TO ITS TIME, and no place is kept for a line that has left. The
   cases two fresh readers found on paper (31 Dec 26), each by the app's own controls: what an Undo gives back, what a load left off, one line and
   not two, the order of work in one press, whose the order is. */
import { beforeEach, describe, expect, it } from 'vitest'
import { PID, signInAs, useMsqWorld } from '../test-support/msq-world'
import { accept, amend, as, copyPlan, FRI, friday, live, load, meeting, moveTo, plainDay, plan, plans, publish, remove, said, save, settle, two, type, useFriday, version } from '../test-support/waiting-doors'
import { arrow, press } from '../test-support/waiting-kit'
import { DAYS } from '../engine/data'
import { dayDrafts, dayFromPlan } from '../engine/drafts'
import { weekDates } from '../engine/editlog'
import { drawnGround } from '../engine/order'
import { posKey } from '../engine/rowids'
import { dayNow } from '../engine/overlay'
import { INPUTS } from '../engine/inputs'
import { acceptInput } from '../engine/slots'
import { loadWeek } from '../state/store'
import { addDayTpl, DAYTPL_CFG } from '../engine/daytpl'
import { dayApproved, dayDiscardCount, dayShownPendCount, SCHED, signShown } from '../engine/publish'
import { CURWEEK } from '../engine/waves'
import { FRESHADD, setBoardDay, setPage } from '../state/view'
import { dayHTML } from './html'
import { globalRedo, globalUndo } from '../undo/timeline'
import { commitInput, draftOf } from './inputedit'
import { writeSign } from './oilsign'
import { rowMove, rowTake } from './reqdoor'
import { pickDayTpl } from './board'
import { UNIT } from '../engine/unitview'

useMsqWorld(); useFriday()
const rows = (d: any = friday()) => drawnGround(d).map(x => x.row.prog).join(' ')
const at = (p: string, di = FRI) => (DAYS[di] as any).ground.findIndex((g: any) => g.prog === p)
const look = (id: string) => rows(dayFromPlan(FRI, dayDrafts(FRI).find((x: any) => String(x.id) === id)!.d, { id }).day)
const count = () => (dayApproved(FRI) ? dayShownPendCount(FRI) : 0)
const order = () => said().filter(l => /order changed/i.test(`${l.where} ${l.what}`)).map(l => l.who).join()
const board = (di = FRI) => { setPage('editsched'); setBoardDay(di) }
const undo = async (n = 1) => { for (let i = 0; i < n; i++) { globalUndo(); board(); await settle() } }
const redo = async (n = 1) => { for (let i = 0; i < n; i++) { globalRedo(); board(); await settle() } }
const drag = async (p: string, q: string) => { arrow(`mv:g.${FRI}.${at(p)}`, `mv:g.${FRI}.${at(q)}`); await settle() }
const line = async (p: string, t: string, di = FRI) => { board(di); press({ gradd: String(di) }); await settle(); const k = `gr:${di}.${(DAYS[di] as any).ground.length - 1}`; await type(k + '.prog', p); await type(k + '.str', t); await type(k + '.end', '16:00'); board() }
const remark = async (p: string, w: string, di = FRI) => { await type(`gr:${di}.${at(p, di)}.rmks`, w) }
const start = async (p: string, t: string) => { await type(`gr:${FRI}.${at(p)}.str`, t) }
const iso = (d: number) => weekDates(CURWEEK)[d]!
const fileAt = async (who: string[], title: string, t: string, day = FRI) => {
  const s = +t.slice(0, 2) * 60 + +t.slice(3), draft = draftOf({ person: who[0], type: 'Meeting', title, date: 'Jul 17', yr: 2026, allday: false, s, e: s + 60, remarks: '' })
  expect(commitInput(null, { ...draft, start: iso(day), end: iso(day) } as any, who)).toBe(true); await settle()
}
const retime = (t: string, title = 'Review', who?: string[]) => save({ sTime: t, eTime: `${String(+t.slice(0, 2) + 1).padStart(2, '0')}:00` }, title, who)
const thu = (t = 'Review') => moveTo(FRI - 1, t), fri = (t = 'Review') => moveTo(FRI, t)
const sign = async () => { for (const r of ['cur', 'sked', 'plan', 'appr']) writeSign(FRI, r, PID.saber); await settle() }
const see = (names: string, n: number) => expect([rows(), count()]).toEqual([names, n])
beforeEach(() => { plainDay(); friday().ground = []; (DAYS[FRI - 1] as any).ground = []; as('saber', 7); board() })

describe('an Undo gives back the day as it was saved', () => {
  const dragged = async (out: boolean) => { await line('EARLY', '08:00'); await fileAt(['pike'], 'Lunch', '11:00'); await drag('LUNCH', 'EARLY'); expect(rows()).toBe('LUNCH EARLY'); if (out) { await publish(); as('hunter', 9) } }
  const between: [string, () => Promise<unknown>, number][] = [
    ['a line given a new time', () => start('EARLY', '07:00'), 1], ['two edits', async () => { await start('EARLY', '07:00'); await remark('EARLY', 'R') }, 2],
    ['a copy of the plan', copyPlan, 1], ['the sign-offs', sign, 4],
  ]
  for (const [how, act, n] of between) for (const out of [false, true]) it(`${how}, ${out ? 'published' : 'a draft'}: deleted, then all undone, redone, undone`, async () => {
    await dragged(out); await remove('Lunch'); expect(rows()).toBe('EARLY')
    await act()
    await undo(n + 1); see('LUNCH EARLY', 0)
    await redo(n + 1); expect(rows()).toBe('EARLY')
    await undo(n + 1); see('LUNCH EARLY', 0)
  })
  it('moved to Thursday, the day changed, both undone', async () => { await dragged(true); await thu('Lunch'); await start('EARLY', '07:00'); await undo(2); see('LUNCH EARLY', 0) })
  it('away and back, and both undone: where it was dragged', async () => { await dragged(true); await thu('Lunch'); await fri('Lunch'); expect(rows()).toBe('EARLY LUNCH'); await undo(2); see('LUNCH EARLY', 0) })
  it('rejected and accepted: at its time; undone: where it was dragged', async () => { await dragged(true); await accept('x', 'Lunch'); await accept('g', 'Lunch'); see('EARLY LUNCH', 1); await undo(2); see('LUNCH EARLY', 0) })
})

/* (turned 1 Jan 27: a load took off one filed since, and it stayed off on every plan. It leaves it on now, where its time says) */
describe('one filed since, and a version loaded that lacks it', () => {
  const out = async () => { await line('BRIEF', '10:00'); await publish(); const v = version(); await fileAt(['pike'], 'Review', '09:00'); await drag('REVIEW', 'BRIEF'); expect(rows()).toBe('BRIEF REVIEW'); const p = await two(); expect(await amend()).toBe(true); await load(v); expect(rows()).toBe('REVIEW BRIEF'); return p }
  it('is on as another plan is looked at, picked and copied, and with a new time', async () => {
    const { a } = await out()
    expect(look(a)).toBe('BRIEF REVIEW'); await plan(a); expect(rows()).toBe('BRIEF REVIEW')   // (that plan's own order)
    await copyPlan(); expect(rows()).toBe('BRIEF REVIEW'); await retime('09:30'); expect(rows()).toBe('BRIEF REVIEW')
  })
  it('rejected and accepted, it is at its time on every plan', async () => { const { a } = await out(); await accept('x'); expect(rows()).toBe('BRIEF'); await accept('g'); expect(rows()).toBe('REVIEW BRIEF'); await plan(plans().find(x => x !== live())!); expect([rows(), a.length > 0]).toEqual(['REVIEW BRIEF', true]) })
  it('moved away and back, it comes on by itself, at its time', async () => { await out(); await thu(); await fri(); expect(rows()).toBe('REVIEW BRIEF') })
  it('moved away first, the version loaded, moved back: it comes on by itself', async () => {
    await line('BRIEF', '10:00'); await publish(); const v = version(); await fileAt(['pike'], 'Review', '09:00'); await amend(); await thu(); await load(v); expect(rows()).toBe('BRIEF'); await fri(); see('REVIEW BRIEF', 0)
  })
  it('the day’s only version loaded while it is on Thursday, then moved back', async () => {
    await line('BRIEF', '10:00'); await fileAt(['pike'], 'Review', '09:00'); await publish(); const v = version(); await remark('BRIEF', 'R'); await thu(); await load(v); expect(rows()).toBe('BRIEF'); await fri(); see('REVIEW BRIEF', 0)
  })
  it('the load undone and redone', async () => { await out(); await undo(); expect(rows()).toBe('BRIEF REVIEW'); await redo(); expect(rows()).toBe('REVIEW BRIEF') })
})

describe('one that comes back is the same line', () => {
  it('away and back in time order: nothing waits', async () => { await line('STORES', '08:00'); await fileAt(['pike', 'badger'], 'Review', '09:00'); await line('BRIEF', '10:00'); await publish(); const id = friday().ground[at('REVIEW')].rid; await thu(); await fri(); see('STORES REVIEW BRIEF', 0); expect(friday().ground[at('REVIEW')].rid).toBe(id) })
  it('…the day saved without it meanwhile', async () => { await line('BRIEF', '10:00'); await fileAt(['pike', 'badger'], 'Review', '09:00'); await publish(); await thu(); await remark('BRIEF', 'R'); await remark('BRIEF', ''); await fri(); see('REVIEW BRIEF', 0) })
  it('…and one that was on a saved Thursday before', async () => {
    await line('GYM', '08:00', FRI - 1); await fileAt(['pike'], 'Review', '09:00', FRI - 1); await remark('GYM', 'R', FRI - 1); await line('BRIEF', '10:00')
    await fri(); await publish(); await remark('GYM', 'S', FRI - 1); await thu(); await fri(); see('REVIEW BRIEF', 0)
    /* …the day saved without it meanwhile: its own name is still the one it went out with, though the usual one is free again */
    await thu(); await remark('BRIEF', 'R'); await remark('BRIEF', ''); await fri(); see('REVIEW BRIEF', 0)
  })
})

describe('the order of work', () => {
  it('ALL AVAIL dragged from one input on to another: the one that comes sees only what stays', async () => {
    await fileAt(['pike'], 'Lunch', '08:00'); await line('BRIEF', '10:00'); await drag('BRIEF', 'LUNCH'); expect(rows()).toBe('BRIEF LUNCH')
    await fileAt(['allavail', 'badger'], 'Safety', '09:00'); expect(rows()).toBe('BRIEF LUNCH')
    expect(rowMove(`g:${FRI}.${at('SAFETY')}`, `g:${FRI}.${at('LUNCH')}.+`)).toBe('done'); await settle()
    expect(rows()).toBe('SAFETY BRIEF')
  })
  it('a version loaded: one filed since goes by the times that then show', async () => {
    await fileAt(['pike'], 'Review', '09:00'); await publish(); const v = version(); await retime('14:00'); await fileAt(['badger'], 'Lunch', '11:00'); await line('NOTE', '15:00'); await load(v)
    expect(rows()).toBe('LUNCH REVIEW')
  })
  it('…and not beside the lines it once came between', async () => {
    await line('BRIEF', '10:00'); await line('BUS', '12:00'); await publish(); const v = version(); await start('BRIEF', '14:00'); await fileAt(['badger'], 'Lunch', '11:00'); expect(rows()).toBe('LUNCH BRIEF BUS'); await load(v)
    expect(rows()).toBe('BRIEF LUNCH BUS')
  })
  it('a version that had it for ALL AVAIL, loaded once it names people: at its time', async () => {
    await line('BRIEF', '10:00'); await fileAt(['allavail'], 'Review', '09:00'); await publish(); const v = version(); await save({}, 'Review', ['pike']); expect(rows()).toBe('REVIEW BRIEF'); await remark('BRIEF', 'R'); await load(v); expect(rows()).toBe('REVIEW BRIEF')
  })
  it('filed, and given a new time before the day is saved: it stays', async () => { await line('BRIEF', '10:00'); await fileAt(['pike'], 'Review', '11:00'); await retime('09:00'); expect(rows()).toBe('BRIEF REVIEW'); await remark('BRIEF', 'R'); expect(rows()).toBe('BRIEF REVIEW') })
  it('two filed, the first given a new time: neither moves', async () => { await fileAt(['pike'], 'Review', '14:00'); await fileAt(['badger'], 'Lunch', '10:00'); await retime('08:00'); expect(rows()).toBe('LUNCH REVIEW') })
})

describe('the ring', () => {
  const ringed = () => [...FRESHADD].map(k => posKey(k, DAYS)).flatMap(k => (k ? [(DAYS[+k.split(/[:.]/)[1]!] as any).ground[+k.split('.')[1]!].prog] : []))
  const only = async (act: () => Promise<unknown>) => { FRESHADD.clear(); await act(); return [...new Set(ringed())].join() }
  it('on every coming, by whatever door; on nothing else', async () => {
    await line('BRIEF', '10:00')
    expect(await only(() => fileAt(['pike'], 'Review', '09:00'))).toBe('REVIEW')
    expect(await only(() => retime('11:00'))).toBe(''); expect(await only(() => drag('REVIEW', 'BRIEF'))).toBe('')
    expect(await only(() => accept('x'))).toBe(''); expect(await only(() => accept('g'))).toBe('REVIEW')
    expect(await only(() => undo(2))).toBe(''); expect(await only(() => redo(2))).toBe('')
    expect(await only(thu)).toBe('REVIEW'); expect(await only(fri)).toBe('REVIEW')
    expect(await only(() => save({}, 'Review', ['pike', 'badger']))).toBe('')
  })
  it('ALL AVAIL taken off one that names somebody too, on its row or in its window', async () => {
    await fileAt(['allavail', 'badger'], 'Safety', '09:00'); expect(rows()).toBe('')
    expect(await only(async () => { expect(rowTake(`g:${FRI}.${at('SAFETY')}`)).toBe('done'); await settle() })).toBe('SAFETY'); expect(rows()).toBe('SAFETY')
    await save({}, 'Safety', ['allavail', 'badger']); expect(await only(() => save({}, 'Safety', ['badger']))).toBe('SAFETY')
  })
})

it('the numbers are seen nowhere: the same day with other numbers prints, counts, signs and is told the same', async () => {
  await line('BRIEF', '10:00'); await fileAt(['pike'], 'Review', '09:00'); await publish(); const v = version(); await remark('BRIEF', 'R'); await sign()
  const seen = () => JSON.stringify([rows(), count(), said(), dayDiscardCount(FRI, v), signShown(FRI), (['cur', 'sked', 'plan', 'appr'] as const).map(r => (SCHED as any).sign[FRI]?.[r]), dayHTML(FRI, false)])
  const was = seen(), r = meeting(), g = friday().ground[at('REVIEW')]
  expect(g.arr).toBe(r.came.t); expect(JSON.parse(was)[4]).toBeTruthy()
  r.came = { ...r.came, t: r.came.t + 'z' }; g.arr = r.came.t
  expect(seen()).toBe(was)
  addDayTpl(FRI, 'T'); expect(JSON.stringify(DAYTPL_CFG)).not.toMatch(/"arr"|"src"/); DAYTPL_CFG.splice(0)
})
it('a day as an arrival finds it: less a line whose input is gone, the others as their inputs now are', async () => {
  await line('BRIEF', '10:00'); await fileAt(['pike'], 'Review', '09:00'); const d = friday(), r = meeting(); r.s = 13 * 60
  expect(dayNow(d).ground.map((g: any) => `${g.prog} ${g.str}`).sort()).toEqual(['BRIEF 10:00', 'REVIEW 13:00'])
  ;(INPUTS as any[]).splice(INPUTS.indexOf(r), 1); expect(dayNow(d).ground.map((g: any) => g.prog)).toEqual(['BRIEF'])
})

describe('whose the order is', () => {
  const upTo = async (gym = '') => { await line('BRIEF', '10:00'); await fileAt(['pike'], 'Review', '09:00'); await drag('REVIEW', 'BRIEF'); await publish(); await drag('REVIEW', 'BRIEF'); expect([rows(), order()]).toEqual([gym + 'REVIEW BRIEF', 'Saber']); as('hunter', 9) }
  it('dragged by one, then moved away and back by another: the one who brought it back', async () => { await upTo(); await thu(); await fri(); expect([rows(), order()]).toEqual(['REVIEW BRIEF', 'Hunter']) })
  it('…rejected and accepted by the other', async () => { await upTo(); await accept('x'); await accept('g'); expect([rows(), order()]).toEqual(['REVIEW BRIEF', 'Hunter']) })
  it('…dragged there again by a third act: the newest drag', async () => { await upTo(); await thu(); await fri(); await drag('REVIEW', 'BRIEF'); as('saber', 10); await drag('REVIEW', 'BRIEF'); expect([rows(), order()]).toEqual(['REVIEW BRIEF', 'Saber']) })
  /* A PLAN PICKED NAMES ITS PICKER for what the plan itself held as the day went out, never for what an input did on every plan (D4780, D4781, D4882) */
  const three = async () => { await line('STORES', '09:00'); await fileAt(['pike'], 'Review', '09:00'); await line('BRIEF', '09:00'); expect(rows()).toBe('STORES REVIEW BRIEF'); await publish(); return two() }
  const saw = () => [rows(), order()], BACK = 'STORES BRIEF REVIEW'
  it('put on again on one plan by one, the other plan picked by another: whoever put it on, however often it is picked', async () => {
    const { a, b } = await three(); await accept('x'); await accept('g'); expect(saw()).toEqual([BACK, 'Saber'])
    as('hunter', 9); await plan(a); expect(saw()).toEqual([BACK, 'Saber']); await plan(b); expect(saw()).toEqual([BACK, 'Saber']); as('saber', 10); await plan(a); expect(saw()).toEqual([BACK, 'Saber'])
  })
  it('...rejected on one plan, accepted on the other', async () => {
    const { a, b } = await three(); await accept('x'); await plan(a); await accept('g'); expect(saw()).toEqual([BACK, 'Saber']); as('hunter', 9); await plan(b); expect(saw()).toEqual([BACK, 'Saber'])
  })
  it('...a line dragged on one plan, the meeting put on again on the other, all by one', async () => {
    const { a, b } = await three(); await drag('BRIEF', 'STORES'); await plan(a); await accept('x'); await accept('g'); as('hunter', 9); await plan(b); expect(saw()).toEqual(['BRIEF STORES REVIEW', 'Saber'])
  })
  it('...a line dragged by one, the meeting put on again by another: each for the pair that is theirs', async () => {
    const { a, b } = await three(); await drag('BRIEF', 'STORES'); await plan(a); as('hunter', 9); await accept('x'); await accept('g'); await plan(b); expect([rows(), order().split(/, /).sort().join()]).toEqual(['BRIEF STORES REVIEW', 'Hunter,Saber'])
  })
  it('...by another day and back', async () => {
    const { a } = await three(); await thu(); await fri(); as('hunter', 9); await plan(a); expect(saw()).toEqual([BACK, 'Saber'])
  })
  it('...by ALL AVAIL and back to its people', async () => {
    const { a } = await three(); await save({}, 'Review', ['allavail']); await save({}, 'Review', ['pike']); expect(saw()).toEqual([BACK, 'Saber']); as('hunter', 9); await plan(a); expect(saw()).toEqual([BACK, 'Saber'])
  })
  it('sent to ALL AVAIL by one, named again by another: the one who named', async () => {
    await three(); await save({}, 'Review', ['allavail']); as('hunter', 9); await save({}, 'Review', ['pike']); expect(saw()).toEqual([BACK, 'Hunter'])
  })
  it('a person added to one that stands changes no name', async () => {
    await three(); await accept('x'); await accept('g'); as('hunter', 9); await save({}, 'Review', ['pike', 'badger']); expect(saw()).toEqual([BACK, 'Saber'])
  })
  it('an order a plan held as the day went out is still its picker\'s', async () => {
    await line('STORES', '09:00'); await line('BRIEF', '09:00'); const { a } = await two(); await drag('BRIEF', 'STORES'); const mine = rows(); await plan(a); await publish()
    const other = plans().find((x: string) => x !== a)!; as('hunter', 9); await plan(other); expect([mine, ...saw()]).toEqual(['BRIEF STORES', 'BRIEF STORES', 'Hunter'])
  })
  it('another line taken off names nobody new', async () => { await line('GYM', '11:00'); await upTo('GYM '); await remark('BRIEF', 'R'); expect(order()).toBe('Saber') })
})

/* A NEW FIRST DAY IS NO ARRIVAL WHERE THE LINE ALREADY STANDS ON IT (the plan's reader, 31 Dec 26; D4882: only a drag or a sort moves a line that stands there) */
describe('the dates of one whose line stands on the day', () => {
  const span = (from: number, to: number) => save({ start: iso(from), end: iso(to) }), here = 'BRIEF BUS REVIEW'
  const low = async (from: number, to: number, who: string = 'pike') => {
    await line('BRIEF', '10:00'); await line('BUS', '12:00'); await fileAt([who], 'Review', '09:00', from); await span(from, to)
    if (!rows().includes('REVIEW')) { await accept('x'); await accept('g') }
    await drag('REVIEW', 'BUS'); expect(rows()).toBe(here)
  }
  it('several days, accepted on its last, that day then made its first: it stands, no ring, no new order', async () => {
    await low(FRI - 2, FRI); await publish(); expect(count()).toBe(0); as('hunter', 9); FRESHADD.clear(); await span(FRI, FRI)
    expect([rows(), order(), FRESHADD.size]).toEqual([here, '', 0]); await undo(); expect([rows(), count()]).toEqual([here, 0]); await redo(); expect([rows(), order()]).toEqual([here, ''])
  })
  it('...on a draft, and on the other plan too', async () => {
    await low(FRI - 2, FRI); const { a, b } = await two(); await span(FRI, FRI); expect(rows()).toBe(here); await plan(a); expect(rows()).toBe(here); await plan(b); expect(rows()).toBe(here)
  })
  it.each(['hunter', 'ranger'] as const)('its first day made a day earlier and back again, by %s: it stands', async who => {
    await low(FRI, FRI + 1, PID.ranger); await publish(); as('hunter', 9); if (who === 'ranger') signInAs('ranger')
    await span(FRI - 1, FRI + 1); expect(rows()).toBe(here); await span(FRI, FRI + 1); expect([rows(), order(), count()]).toEqual([here, '', 0])
  })
  it('...over two weeks: from Friday to the next Tuesday, accepted on the Monday, that Monday made its first day', async () => {
    const v = String(CURWEEK), next = async () => { loadWeek('20/07/2026'); setPage('editsched'); setBoardDay(0); await settle() }, on = () => rows(DAYS[0]).split(' ').filter(x => x === 'KIT' || x === 'REVIEW').join(' ')   // (less the demo's own that Monday)
    await fileAt(['pike'], 'Review', '09:00', FRI); await save({ start: iso(FRI), end: '2026-07-21' }); await accept('x'); await next(); 
    await line('KIT', '10:00', 0); expect(acceptInput(0, meeting(), 'g')).toBe(true); await settle(); setBoardDay(0); const n = (p: string) => (DAYS[0] as any).ground.findIndex((g: any) => g.prog === p)
    arrow(`mv:g.0.${n('REVIEW')}`, `mv:g.0.${n('KIT')}`); await settle(); expect(on()).toBe('KIT REVIEW'); await save({ start: '2026-07-20', end: '2026-07-21' }); expect(on()).toBe('KIT REVIEW')
    loadWeek(v); await settle(); await next(); const back = on(); loadWeek(v); await settle(); expect(back).toBe('KIT REVIEW')
  })
  it('...while one that did stand on another day, moved here by its dates, comes to its time with the ring', async () => {
    await line('BRIEF', '10:00'); await line('BUS', '12:00'); await fileAt(['pike'], 'Review', '11:00', FRI - 1); await span(FRI - 1, FRI); expect(rows()).toBe('BRIEF BUS'); FRESHADD.clear()
    await span(FRI, FRI); expect([rows(), FRESHADD.size]).toEqual(['BRIEF REVIEW BUS', 1])
  })
})

/* EACH SQUADRON HAS ITS OWN FRIDAY: a load or a day template on one touches no input of the other's (the plan's reader, 31 Dec 26) */
describe('the other squadron on the same date', () => {
  const its = async (who: 'kestrel' | 'osprey') => { signInAs(who); expect(UNIT).toBe('u149'); board(); await settle() }
  const other = async () => { await its('kestrel'); friday().ground = []; await line('KBRIEF', '10:00'); await its('osprey'); await fileAt(['osp9'], 'Osmeet', '14:00'); await its('kestrel'); expect(rows()).toBe('KBRIEF OSMEET') }
  const kept = () => JSON.stringify(meeting('Osmeet').came)
  const day142 = async () => { as('hunter', 7); await line('BRIEF', '10:00') }
  it.each(['hunter', 'saber'] as const)('an older version loaded on 142 by %s, with a meeting of 149 beside a line there', async who => {
    await day142(); await publish(); const v = version(); await remark('BRIEF', 'ROOM 9'); await other(); const was = kept(); expect(JSON.parse(was).over.length).toBe(1)
    as(who, 10); expect(friday().ground[0].rmks).toBe('ROOM 9'); await load(v); expect([friday().ground[0].rmks || '', count(), kept() === was]).toEqual(['', 0, true])
  })
  it.each(['hunter', 'saber'] as const)('a day template put on 142 by %s', async who => {
    await day142(); await other(); const was = kept()
    as(who, 10); const t = addDayTpl(FRI, 'Usual')!.id; await line('BUS', '12:00'); expect(rows()).toBe('BRIEF BUS'); expect(pickDayTpl(FRI, t)).toBe('applied'); await settle(); expect([rows(), kept() === was]).toEqual(['BRIEF', true]); DAYTPL_CFG.splice(0)
  })
  it('149 loads while 142 has one: the other way round', async () => {
    await day142(); await fileAt(['pike'], 'Review', '14:00'); const was = JSON.stringify(meeting().came)
    await its('kestrel'); friday().ground = []; await line('KBRIEF', '10:00'); await publish(); const v = version(); await remark('KBRIEF', 'ROOM 2'); await load(v)
    expect([friday().ground[0].rmks || '', JSON.stringify(meeting().came) === was]).toEqual(['', true])
  })
  it('149\'s list, a meeting given a new time on it, stands through the master admin\'s load on 142', async () => {
    await day142(); await publish(); const v = version(); await remark('BRIEF', 'ROOM 9'); await other(); await save({ sTime: '08:00', eTime: '09:00' }, 'Osmeet'); expect(rows()).toBe('KBRIEF OSMEET')
    as('saber', 10); await load(v); await its('kestrel'); expect(rows()).toBe('KBRIEF OSMEET')
  })
})
