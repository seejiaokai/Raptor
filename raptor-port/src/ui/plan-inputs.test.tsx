// @vitest-environment jsdom
/* AN INPUT'S ROW GOES BY THE INPUT, NEVER BY THE PLAN (D4781, D4783; engine/drafts.ts dayFromPlan). Picking another plan of a day never puts a
   meeting or any other input on the programme and never takes one off, on a day not out yet and on a published one; and "To go out" names
   whoever filed, rejected, accepted, deleted or moved it. An older version loaded still brings back what it had (D363, D98). Pressed by the
   app's own controls (test-support/waiting-doors.ts); each case is the same on every plan, and there and back. */
import { describe, expect, it, vi } from 'vitest'
import { PID, useMsqWorld } from '../test-support/msq-world'
import {
  accept, amend, as, copyPlan, file, FRI, friday, load, meeting, moveTo, plainDay, plan, publish, redBox, remove, said, save, seat, settle, two, type, useFriday, version, whoFor, withdraw,
} from '../test-support/waiting-doors'
import { arrow, press } from '../test-support/waiting-kit'
import { DAYS } from '../engine/data'
import { elogLoad } from '../engine/editlog'
import { HOOKS } from '../engine/hooks'
import { groundOrder } from '../engine/order'
import { dayShownPendCount, daySigned } from '../engine/publish'
import { loadWeek } from '../state/store'
import { DPREV, setDayPreview } from '../state/view'
import { globalRedo, globalUndo } from '../undo/timeline'
import { dayHTML, dayPreviewHTML, withDaySnap } from './html'
import { commitInput, draftOf } from './inputedit'
import { writeSign } from './oilsign'

useMsqWorld(); useFriday()

const ONE = ['pike'], TWO = ['pike', 'badger']
/** the input: how it is filed, its rows on Friday and on Thursday, and what of it waits, with whose name and when */
const stands = (title = 'Review') => {
  const r = meeting(title), up = title.toUpperCase(), rows = (d: any) => d.ground.filter((g: any) => g.src && g.prog === up).map((g: any) => `${g.rid} ${g.str} ${[g.who, ...(g.more || [])]}${g.kept ? ' kept' : ''}`)
  return { filed: r ? String(r.acc || 'on its way') : 'gone', friday: rows(friday()), thursday: rows(DAYS[3]).map((x: string) => x.replace(/^[^ ]+ /, '')), waits: said().filter(l => l.where.toUpperCase().includes(up)).map(l => `${l.where} · ${l.what} · ${l.who} ${l.when}`) }
}
const onDay = (title = 'Review') => stands(title).friday.length
const signs = () => { for (const role of ['cur', 'sked', 'plan', 'appr']) writeSign(FRI, role, PID.saber) }
const away = async () => { loadWeek('20/07/2026'); await settle(); loadWeek('13/07/2026'); await settle(); elogLoad() }

/* what Saber does to it on Plan B at eight, with Plan A parked as the day stood before */
const ACTS: [name: string, before: 'none' | 'on' | 'rejected', act: () => Promise<unknown>, rows: number][] = [
  ['filed', 'none', () => file(ONE), 1],
  ['filed for two people', 'none', () => file(TWO), 1],
  ['accepted', 'rejected', () => accept('g'), 1],
  ['rejected', 'on', () => accept('x'), 0],
  ['rejected and accepted again', 'on', async () => { await accept('x'); await accept('g') }, 1],
  ['deleted', 'on', () => remove(), 0],
  ['moved under Unavailable', 'on', async () => { await accept('x'); await accept('u') }, 0],
  ['moved under Unavailable, and back onto the programme', 'on', async () => { await accept('x'); await accept('u'); await accept('x'); await accept('g') }, 1],
  ['moved to Thursday', 'on', () => moveTo(3), 0],
  ['moved to Thursday and back', 'on', async () => { await moveTo(3); await moveTo(FRI) }, 1],
  ['given another person', 'on', () => save({}, 'Review', ['pike', 'bullet']), 1],
  ['re-timed', 'on', () => save({ sTime: '09:20' }), 1],
]
describe.each([['a day not out yet', false], ['a published day', true]] as const)('%s', (_, out) => {
  it.each(ACTS)('an input %s on one plan: the same on every other, there and back, and after a copy', async (_n, before, act, rows) => {
    plainDay(); as('saber', 7)
    if (before !== 'none') { await file(TWO); if (before === 'rejected') await accept('x') }
    const { a, b } = await two(); if (out) await publish()
    as('saber', 8); await act()
    const was = stands(), count = () => (out ? dayShownPendCount(FRI) : 0), had = count()   // (a day not out yet shows no count)
    expect(was.friday.length).toBe(rows)
    if (out) expect(was.waits.every(l => / Saber 15\/7 08:00$/.test(l)), was.waits.join('\n')).toBe(true)
    as('hunter', 9); await plan(a); expect(stands()).toEqual(was); expect(count()).toBe(had)
    as('hunter', 10); await plan(b); expect(stands()).toEqual(was)
    const c = await copyPlan(); await plan(a); await plan(c); expect(stands()).toEqual(was)
    await away(); expect(stands()).toEqual(was)
    await plan(b); expect(stands()).toEqual(was); expect(count()).toBe(had)
  })
  it('an Other moved under Unavailable stays there, whichever plan is picked, and is on every plan once it is moved back', async () => {
    plainDay(); as('saber', 7)
    expect(commitInput(null, { ...draftOf({ person: 'pike', type: 'Other', title: 'Errand', date: 'Jul 17', yr: 2026, allday: false, s: 540, e: 600, remarks: '' }), start: '2026-07-17', end: '2026-07-17' } as any, ONE)).toBe(true); await settle()
    expect(onDay('Errand')).toBe(1)
    const { a, b } = await two(); if (out) await publish()
    as('saber', 8); await accept('x', 'Errand'); expect(await accept('u', 'Errand')).toBe(true)
    const off = stands('Errand'); expect(off).toMatchObject({ filed: 'u', friday: [] })
    as('hunter', 9); await plan(a); expect(stands('Errand')).toEqual(off)
    as('saber', 10); await accept('x', 'Errand'); expect(await accept('g', 'Errand')).toBe(true)
    const back = stands('Errand'); expect(back).toMatchObject({ filed: 'g' }); expect(back.friday.length).toBe(1)
    as('hunter', 11); await plan(b); expect(stands('Errand')).toEqual(back)
  })
})

describe('whose it is on a published day', () => {
  it('put back by Saber, another plan picked by Hunter and the first again: Saber, at his own time', async () => {
    plainDay(); as('saber', 6); await file(ONE); await accept('g'); await accept('x')
    const { a, b } = await two(); await publish()
    as('saber', 8); await accept('g')
    as('hunter', 9); await plan(a); expect(said().map(l => [l.what, l.who, l.when])).toEqual([['taken off → on the programme', 'Saber', '15/7 08:00']])
    as('hunter', 10); await plan(b); expect(said().map(l => [l.what, l.who, l.when])).toEqual([['taken off → on the programme', 'Saber', '15/7 08:00']])
  })
  it('went out under Unavailable; Saber picks the plan that was copied with its row; Hunter moves it to Thursday and back: no row, and nobody put one on', async () => {
    plainDay(); as('saber', 6); await file(ONE)
    const { a, b } = await two(); await plan(a); await accept('x'); await accept('u'); await publish()
    as('saber', 8); await plan(b); expect(onDay()).toBe(0); expect(said()).toEqual([])
    as('hunter', 9); await moveTo(3); expect(whoFor(/Review/)).toEqual(['Hunter'])
    await moveTo(FRI); expect(onDay()).toBe(0); expect(said()).toEqual([])
  })
  it('its red box pressed on one plan: the same on the other, and theirs who pressed it', async () => {
    plainDay(); as('saber', 7); await file(ONE); const { a, b } = await two(); await publish()
    as('saber', 8); await redBox()
    as('hunter', 9); await plan(a); expect(friday().ground.find((g: any) => g.src).flag).toBe(true); expect(whoFor(/Review/)).toEqual(['Saber'])
    await plan(b); expect(whoFor(/Review/)).toEqual(['Saber'])
  })
  it('an amendment out and taken back between: still theirs', async () => {
    plainDay(); as('saber', 7); await file(ONE); const { a, b } = await two(); await publish()
    as('saber', 8); await accept('x')
    as('hunter', 9); expect(await amend()).toBe(true); await plan(a); expect(onDay()).toBe(0); expect(said()).toEqual([])
    as('hunter', 10); expect(await withdraw()).toBe(true); await plan(b)
    expect(onDay()).toBe(0); expect(whoFor(/Review/)).toEqual(['Saber'])
  })
  it('Undo and Redo of the pick, and of the press before it: the input as it was each time', async () => {
    plainDay(); as('saber', 7); await file(ONE); const { a } = await two(); await publish()
    as('saber', 8); const on = stands(); await accept('x'); const off = stands(); await plan(a); expect(stands()).toEqual(off)
    expect(globalUndo().ok).toBe(true); await settle(); expect(stands()).toEqual(off)
    expect(globalUndo().ok).toBe(true); await settle(); expect(stands()).toEqual(on)
    expect(globalRedo().ok).toBe(true); await settle(); expect(stands()).toEqual(off)
    expect(globalRedo().ok).toBe(true); await settle(); expect(stands()).toEqual(off)
  })
})

describe('a version loaded is as it was (D363, D98)', () => {
  it('a deleted input’s row comes back with the version, named for who loaded it; it goes when another plan is picked, and does not come back with the plan', async () => {
    plainDay(); as('saber', 7); await file(ONE); const { a, b } = await two(); await publish(); const v0 = version()
    as('saber', 8); await remove(); expect(await amend()).toBe(true)
    as('hunter', 9); await load(v0); expect(onDay()).toBe(1); expect(whoFor(/Review/i)).toEqual(['Hunter'])
    as('saber', 10); await plan(a); expect(onDay()).toBe(0); expect(said()).toEqual([])
    await plan(b); expect(onDay()).toBe(0); expect(said()).toEqual([])
  })
  it('…and an amendment out with it: it goes as another plan is picked, and the picker is not named, for who deleted it did so before that amendment', async () => {
    plainDay(); as('saber', 7); await file(ONE); const { a } = await two(); await publish(); const v0 = version()
    as('hunter', 8); await remove(); as('saber', 9); await load(v0); await type(`ap:${FRI}.0.str`, '05:05'); expect(await amend()).toBe(true); expect(said()).toEqual([])
    as('hunter', 10); await plan(a)
    expect(said().filter(l => /review/i.test(l.where))).toMatchObject([{ what: 'on the programme → removed', who: 'earlier' }])
  })
  it('a rejected input comes back with the version that had it, and is then on every plan', async () => {
    plainDay(); as('saber', 7); await file(ONE); const { a } = await two(); await publish(); const v0 = version()
    as('saber', 8); await accept('x'); expect(await amend()).toBe(true)
    as('hunter', 9); await load(v0); expect(onDay()).toBe(1); const was = stands(); expect(whoFor(/Review/i)).toEqual(['Hunter'])
    as('saber', 10); await plan(a); expect(stands()).toEqual(was)
  })
})

/* the last read's hidden change (29 Dec 26): the row is the scheduler's own once its input is gone */
/* the mend before this one asked the live day where every input stood, and the live day cannot say on which side of a line it has not got (the read of the
   mends, 29 Dec 26; the design: engine/drafts.ts levelPlans, D4785; pressed at random: ui/plan-place-random.test.tsx) */
describe('a line typed by hand between two inputs of one start, on one plan alone', () => {
  const names = () => groundOrder(friday().ground, friday().gman).map((x: any) => x.row.prog).filter((p: string) => ['REVIEW', 'MIDDLE', 'LUNCH'].includes(p))
  const middle = async (t: string) => { press({ gradd: String(FRI) }); await settle(); const i = friday().ground.length - 1; await type(`gr:${FRI}.${i}.prog`, 'MIDDLE'); if (t) { await type(`gr:${FRI}.${i}.str`, t); await type(`gr:${FRI}.${i}.end`, '10:00') } }
  it.each([['at 09:00', false], ['with no start', true]])('%s: another plan picked and this one again, the line where it was, nothing waits, the four names stand', async (_, allday) => {
    plainDay(); as('saber', 7); await file(['pike']); if (allday) await save({ allday: true })
    const { a, b } = await two(); await middle(allday ? '' : '09:00'); await file(['badger'], 'Lunch'); if (allday) await save({ allday: true }, 'Lunch')
    for (const role of ['cur', 'sked', 'plan', 'appr']) writeSign(FRI, role, PID.saber)
    await settle(); expect(names()).toEqual(['REVIEW', 'MIDDLE', 'LUNCH']); expect(daySigned(FRI)).toBe(true)
    as('hunter', 8); await plan(a); expect(names()).toEqual(['REVIEW', 'LUNCH']); await plan(b); expect(names()).toEqual(['REVIEW', 'MIDDLE', 'LUNCH']); expect(daySigned(FRI)).toBe(true)
    await publish(); await plan(a); await plan(b); expect(names()).toEqual(['REVIEW', 'MIDDLE', 'LUNCH']); expect([dayShownPendCount(FRI), said()]).toEqual([0, []])
  })
  it('taken off the other plan, it stays between them on this one', async () => {
    plainDay(); as('saber', 7); await file(['pike']); await middle('09:00'); await file(['badger'], 'Lunch'); const { a } = await two()
    press({ grdel: `${FRI}.${friday().ground.findIndex((g: any) => g.prog === 'MIDDLE')}` }); await settle(); expect(names()).toEqual(['REVIEW', 'LUNCH'])
    await plan(a); expect(names()).toEqual(['REVIEW', 'MIDDLE', 'LUNCH'])
  })
})

describe('typed on the row of a deleted input an older version brought back', () => {
  const at = () => friday().ground.findIndex((g: any) => g.src)
  it.each([['start', 'str', '09:30', /09:?30/], ['remark', 'rmks', 'big room', /big room/i]] as const)('a new %s has a line and a count of its own, and goes out with the amendment', async (_, field, v, words) => {
    plainDay(); as('saber', 7); await file(ONE); await publish(); const v0 = version(); await remove(); await load(v0); const had = dayShownPendCount(FRI)
    as('hunter', 9); await type(`gr:${FRI}.${at()}.${field}`, v)
    expect(said().filter(l => words.test(l.what)).map(l => l.who)).toEqual(['Hunter']); expect(dayShownPendCount(FRI)).toBe(had + 1)
    expect(await amend()).toBe(true); expect(String(friday().ground[at()][field])).toMatch(words); expect(said()).toEqual([])
  })
  it('a person put on it is never named for whoever had put them in the meeting before', async () => {
    plainDay(); as('saber', 7); await file(ONE); await publish(); const v0 = version()
    as('hunter', 8); await save({}, 'Review', TWO); as('saber', 9); await remove(); await load(v0); as('saber', 10); await seat(`g:${FRI}.${at()}`, 'badger')
    expect(whoFor(/replaces/)).toHaveLength(1); expect(whoFor(/replaces/)).not.toContain('Hunter')
  })
})

describe('where its row stands on the plan coming in: no new order, and none more in the count', () => {
  const talk = (rid: string, prog: string, str: string) => ({ rid, prog, str, end: str && str.replace(':00', ':30'), who: '', rmks: '' })
  /* the day's Ground Programme as it is drawn, read off the page */
  const drawn = () => { const h = String(dayHTML(FRI, false, false)); return ['EARLY', 'REVIEW', 'LATE', 'LUNCH'].map(n => [n, h.lastIndexOf('>' + n)] as const).filter(x => x[1] >= 0).sort((x, y) => x[1] - y[1]).map(x => x[0]) }
  /* the day goes out from a plan that holds the meetings between the two talks; the plan picked was parked before they were filed */
  const set = async (first: string, second: string, times: object, drag: boolean) => {
    plainDay(); friday().ground = [talk('e', 'EARLY', first), talk('l', 'LATE', second)]; if (drag) friday().gman = true
    as('saber', 6); const { a, b } = await two()
    for (const t of ['Review', 'Lunch']) { await file(ONE, t); await save(times, t) }
    /* (the stored list as a drag before the day went out leaves it) */
    const at = (t: string) => friday().ground.find((r: any) => r.prog === t)
    friday().ground = [at('EARLY'), at('REVIEW'), at('LUNCH'), at('LATE')]; await settle(); await publish()
    return { a, b }
  }
  it.each([
    ['the same start', '09:00', '09:00', { sTime: '09:00' }, false],
    ['no time', '', '', { allday: true }, false],
    ['a list dragged by hand before the copy', '11:00', '07:00', { sTime: '09:00' }, true],
  ] as const)('%s', async (_, first, second, times, drag) => {
    const { a, b } = await set(first, second, times, drag), was = drawn()
    expect(was).toEqual(['EARLY', 'REVIEW', 'LUNCH', 'LATE'])
    as('hunter', 9); await plan(a)
    expect(said()).toEqual([]); expect(dayShownPendCount(FRI)).toBe(0); expect(drawn()).toEqual(was)
    await plan(b); expect(said()).toEqual([])
  })
  it('it stands where it stood among the rows of the same start, though the stored list has others between', async () => {
    plainDay(); friday().ground = [talk('l', 'LATE', '09:00'), talk('e', 'EARLY', '08:00')]
    as('saber', 6); const { a } = await two(); await file(ONE); const g = friday().ground
    friday().ground = [g[2], g[0], g[1]]; await settle(); await publish(); const was = drawn(); expect(was).toEqual(['EARLY', 'REVIEW', 'LATE'])
    as('hunter', 9); await plan(a); expect(drawn()).toEqual(was); expect(said()).toEqual([])
  })
})

/* a plan parked before an input was changed holds its row as it then was (the last read's finds 1 and 3, 29 Dec 26) */
describe('a row the plan already has is the input’s as it now stands', () => {
  const names = ['REVIEW', 'LUNCH', 'SAFETY', 'BREAKFAST'], stamp = () => friday().ground.filter((g: any) => g.src).map((g: any) => `${g.prog} ${g.str} ${[g.who, ...(g.more || [])]} ${g.rmks || ''}${g.flag ? ' red' : ''} ${g.rid}`)
  const order = () => { const h = String(dayHTML(FRI, false, false)); return names.map(n => [n, h.lastIndexOf('>' + n)] as const).filter(x => x[1] >= 0).sort((x, y) => x[1] - y[1]).map(x => x[0]) }
  const quiet = (was: string[]) => { expect(order()).toEqual(was); expect(said()).toEqual([]); expect(dayShownPendCount(FRI)).toBe(0) }
  it('one re-timed and another filed at the same start since: no order nobody made, there and back, and through Undo', async () => {
    plainDay(); as('saber', 7); await file(ONE); await file(ONE, 'Lunch'); await save({ sTime: '08:00' }, 'Lunch')
    const { a, b } = await two(); await save({ sTime: '09:00' }, 'Lunch'); await file(ONE, 'Safety'); await publish(); const was = order()
    expect(was).toEqual(['REVIEW', 'LUNCH', 'SAFETY'])
    as('hunter', 8); await plan(a); quiet(was); await plan(b); quiet(was); await plan(a)
    expect(globalUndo().ok).toBe(true); await settle(); quiet(was); expect(globalRedo().ok).toBe(true); await settle(); quiet(was)
  })
  it('one rejected and accepted again beside another of the same start: the same', async () => {
    plainDay(); as('saber', 7); await file(ONE); await file(ONE, 'Lunch'); const { a, b } = await two()
    await accept('x'); await accept('g'); await publish(); const was = order()
    as('hunter', 8); await plan(a); quiet(was); await plan(b); quiet(was)
  })
  it('a list dragged by hand on the plan keeps its own order, and that is a change', async () => {
    plainDay(); as('saber', 7); await file(ONE); await file(ONE, 'Lunch'); const { a, b } = await two(); await plan(a)
    const at = (n: string) => friday().ground.findIndex((g: any) => g.prog === n)   // (the two rows by name: a pick leaves the plan's list as the plan stored it)
    arrow(`mv:g.${FRI}.${at('REVIEW')}`, `mv:g.${FRI}.${at('LUNCH')}`); await settle(); const dragged = order(); expect(dragged).toEqual(['LUNCH', 'REVIEW'])
    await plan(b); await publish(); expect(order()).not.toEqual(dragged)
    as('hunter', 8); await save({ sTime: '09:00', remarks: 'bring maps' }); await plan(a)
    expect(order()).toEqual(dragged); expect(stamp().join()).toContain('bring maps');
  })
  it.each([['', false], [', its list dragged by hand', true]] as const)('the look at the plan shows its name, time, people, remark and red box as they are now%s, and so does the pick', async (_, drag) => {
    plainDay(); as('saber', 7); await file(TWO); if (drag) friday().gman = true; const { a } = await two(); await publish()
    as('hunter', 8); await save({ title: 'Breakfast', sTime: '09:20', remarks: 'bring maps' }, 'Review', ['bullet']); await redBox('Breakfast'); const now = stamp()
    let seen: string[] = []; withDaySnap(FRI, 'd:' + a, () => { seen = stamp() }); expect(seen).toEqual(now)
    setDayPreview(FRI, 'd:' + a); const html = String(dayPreviewHTML(FRI, DPREV.get(FRI), false)); setDayPreview(FRI, null)
    expect(html).toContain('>BREAKFAST'); expect(html).not.toContain('>REVIEW')
    as('saber', 9); await plan(a); expect(stamp()).toEqual(now)
  })
})

describe('what goes with it', () => {
  it('a plan signed while a meeting was on is not signed for the day it makes without it', async () => {
    plainDay(); as('saber', 7); await file(ONE); const { a } = await two(); await plan(a); signs(); expect(daySigned(FRI)).toBe(true)
    await copyPlan(); await accept('x'); expect(daySigned(FRI)).toBe(false)
    as('hunter', 9); await plan(a); expect(onDay()).toBe(0); expect(daySigned(FRI)).toBe(false)
    /* …and is again once the meeting is back: the very day that was signed */
    await accept('g'); expect(daySigned(FRI)).toBe(true)
  })
  it('a plan signed without a meeting is not signed with one filed since', async () => {
    plainDay(); as('saber', 7); const { a } = await two(); await plan(a); signs(); expect(daySigned(FRI)).toBe(true)
    await copyPlan(); await file(ONE); as('hunter', 9); await plan(a); expect(onDay()).toBe(1); expect(daySigned(FRI)).toBe(false)
  })
  it('the look at a plan shows the inputs that will be on it once it is picked', async () => {
    plainDay(); as('saber', 7); await file(ONE); await file(TWO, 'Lunch'); const { a } = await two()
    await accept('x'); await file(ONE, 'Safety')
    const look = () => { setDayPreview(FRI, 'd:' + a); try { return String(dayPreviewHTML(FRI, DPREV.get(FRI), false)) } finally { setDayPreview(FRI, null) } }
    /* (a row's name is in capitals; the crew's own inputs beside the programme are not) */
    const names = (html: string) => ['REVIEW', 'LUNCH', 'SAFETY'].filter(n => html.includes('>' + n))
    expect(names(look())).toEqual(['LUNCH', 'SAFETY'])
    expect(onDay('Lunch') + onDay('Safety')).toBe(2)
    await plan(a); expect(names(String(dayHTML(FRI, false, false)))).toEqual(['LUNCH', 'SAFETY'])
  })
  it('the switch says nothing of an OIL answer, and a row now on another day is still named', async () => {
    const heard: string[] = []; vi.spyOn(HOOKS, 'toast').mockImplementation((m: any) => { heard.push(String(m)) })
    plainDay(); as('saber', 7); await file(ONE); const { a, b } = await two(); await moveTo(3); heard.length = 0
    await plan(a); expect(heard.at(-1)).toMatch(/^Friday is now "Plan A"\. .*Review is left out because it is on Thursday's programme\.$/)
    await plan(b); await moveTo(FRI); await accept('x'); heard.length = 0; await plan(a); expect(heard.at(-1)).toBe('Friday is now "Plan A".')
  })
  /* the plans are brought level all at once as the live one is left (D4785): each still says what it lost, the first time it is picked after (D175) */
  it.each([['three plans', false], ['two plans, and a copy after the move', true]])('a meeting moved to Thursday, %s: every plan that lost its row says so when it is picked, once', async (_, copied) => {
    const heard: string[] = []; vi.spyOn(HOOKS, 'toast').mockImplementation((m: any) => { heard.push(String(m)) })
    const said_ = async (p: string) => { heard.length = 0; await plan(p); return /left out because it is on Thursday's programme/.test(heard.at(-1) || '') }
    plainDay(); as('saber', 7); await file(ONE); const { a, b } = await two(); let c = ''
    if (!copied) c = await copyPlan()
    await moveTo(3); if (copied) c = await copyPlan()   // C is the plan it was moved on, or its copy
    expect(await said_(a)).toBe(true); expect(await said_(b)).toBe(!copied); expect(await said_(c)).toBe(false); expect(await said_(a)).toBe(false); expect(await said_(b)).toBe(false)
  })
  it('back on Friday before a plan is picked: it says nothing, and the row stands where it stood; through Undo of a pick it says it again', async () => {
    const heard: string[] = []; vi.spyOn(HOOKS, 'toast').mockImplementation((m: any) => { heard.push(String(m)) })
    plainDay(); as('saber', 7); await file(ONE); const { a, b } = await two(); const c = await copyPlan(); await moveTo(3); await plan(a); heard.length = 0
    await plan(b); expect(heard.at(-1)).toMatch(/Thursday/); expect(globalUndo().ok).toBe(true); await settle(); heard.length = 0; await plan(b); expect(heard.at(-1)).toMatch(/Thursday/)
    await plan(a); await moveTo(FRI); heard.length = 0; await plan(c); expect(heard.at(-1)).toBe('Friday is now "Plan C".'); expect(onDay()).toBe(1)
  })
})
