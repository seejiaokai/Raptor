// @vitest-environment jsdom
/* WHAT THE OIL LIST ANNOUNCES IS READ NOW, AND WHAT HE PICKED ON IT IS NEVER THROWN AWAY UNSAID (the read by seven of
   22 Dec 26 — three seats). The list stays up while the page behind it works (D641): its holiday can be renamed, shortened
   or undone there, and another holiday entered. D783: "<its name> is now a public holiday"; D782: the list holds every
   input that needs an answer. */
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { PID, withThird } from '../test-support/msq-world'
import { tid, app, doing, press, guardTeardown } from '../test-support/msq-guard-testkit'
import { INPUTS } from '../engine/inputs'
import { NOTICES, noticeSpan, noticesFor } from '../state/notices'
import { holidayAdd, holidayChange } from '../leavewar/state/store'
import { holidaysIn } from '../leavewar/sync'
import { commitInput, draftOf } from './inputedit'
import { OILLIST, setOilList } from './pops'
import { globalUndoEngine, openNotice } from './topstate'

withThird()
afterEach(guardTeardown)
const THU = '2026-07-16', FRI = '2026-07-17', SAT = '2026-07-18', MON = '2026-07-20'
const live = (t: string) => INPUTS.find((r: any) => r.title === t) as any
const file = (title: string, a: number, b = a) => expect(commitInput(null, draftOf({ person: PID.saber, type: 'Duty', title, date: 'Jul ' + a, ...(b > a ? { endDate: 'Jul ' + b } : {}), yr: 2026, allday: true, remarks: '' }), [PID.saber])).toBe(true)
const ph = (from: string, to = from, name = 'Trip') => expect(holidayAdd({ kind: 'ph', name, from, to }).ok).toBe(true)
const change = (from: string, to: { name: string; from: string; to: string }) => expect((holidayChange(holidaysIn('2026').find(x => x.from === from)! as any, { kind: 'ph', ...to }) as any).ok).toBe(true)
const lit = (t: string) => tid('odl-yes-' + live(t).iid)?.getAttribute('aria-pressed')
const lead = () => tid('odl-lead')?.textContent ?? null
const shown = () => tid('win-oilday')?.textContent ?? null
beforeEach(async () => { await app('saber'); await doing(() => { INPUTS.length = 0; NOTICES.splice(0); setOilList(null) }) })

describe('the announcement', () => {
  it('renamed behind its list: the lead and the heading say today’s name', async () => {
    await doing(() => { file('Fri', 17); ph(FRI) })
    expect(lead()).toBe('Trip is now a public holiday.')
    await doing(() => change(FRI, { name: 'Founders', from: FRI, to: FRI }))
    expect.soft(lead()).toBe('Founders is now a public holiday.')
    expect.soft(shown()).toContain('Public holiday · Founders')
  })
  it('an unnamed one shortened behind its list: the lead names the day still off', async () => {
    await doing(() => { file('Two days', 16, 17); ph(THU, FRI, '') })
    expect(lead()).toContain('Thu 16')
    await doing(() => change(THU, { name: '', from: FRI, to: FRI }))
    expect(lead()).toContain('Fri 17')
    expect(lead()).not.toContain('Thu 16')
  })
})

describe('the holiday undone behind its list', () => {
  it('a weekend question is still open: the list stays, announces nothing, and keeps the Yes given for the Saturday alone', async () => {
    await doing(() => { file('Fri', 17); file('Sat', 18); ph(FRI, MON) })
    await press(tid('odl-yes-' + live('Sat').iid))
    await press(tid('odl-yes-' + live('Fri').iid))
    await doing(() => globalUndoEngine().undo())
    expect(OILLIST, 'the Saturday still needs an answer').not.toBeNull()
    expect.soft(lead()).toBeNull()
    expect.soft(shown()).not.toContain('Public holiday')
    expect.soft(tid('odl-yes-' + live('Fri').iid)).toBeNull()
    expect.soft(lit('Sat')).toBe('true')
    /* …and the Friday's Yes went with its holiday: a Redo does not light it again */
    await doing(() => globalUndoEngine().redo())
    expect.soft(lit('Fri')).toBe('false')
    expect.soft(lit('Sat')).toBe('true')
    await press(tid('odl-save'))
    expect([live('Fri').oil?.[FRI] ?? null, live('Sat').oil?.[SAT]]).toEqual([null, 1])
  })
  it('one duty over the run: its Yes keeps the weekend and drops the Friday and the Monday', async () => {
    await doing(() => { file('Long', 17, 20); ph(FRI, MON) })
    await press(tid('odl-yes-' + live('Long').iid))
    await doing(() => globalUndoEngine().undo())
    await press(tid('odl-save'))
    expect(live('Long').oil).toEqual({ '2026-07-18': 1, '2026-07-19': 1 })
  })
  it('nothing left to answer: the list it opened closes', async () => {
    await doing(() => { file('Fri', 17); ph(FRI) })
    await doing(() => globalUndoEngine().undo())
    expect([OILLIST, tid('win-oilday')]).toEqual([null, null])
  })
  it('opened from the bell’s line: no "Public holiday" heading over a day that is none, and no pick comes back', async () => {
    await doing(() => { file('Fri', 17); ph(FRI, MON); setOilList(null) })
    await doing(() => openNotice(noticesFor(PID.saber).find(n => noticeSpan(n)?.a === FRI)!))
    expect(shown()).toContain('Public holiday · Trip')
    await press(tid('odl-yes-' + live('Fri').iid))
    await doing(() => globalUndoEngine().undo())
    expect.soft(shown()).not.toContain('Public holiday')
    await doing(() => globalUndoEngine().redo())
    expect.soft(lit('Fri') ?? 'false').toBe('false')
  })
})

describe('a second holiday entered while the first one’s list is open', () => {
  it('with a pick on it, the list keeps its place; the second’s opens when it closes', async () => {
    await doing(() => { file('Fri', 17); file('Mon', 20); ph(FRI, FRI, 'One') })
    await press(tid('odl-yes-' + live('Fri').iid))
    await doing(() => ph(MON, MON, 'Two'))
    expect.soft(OILLIST?.from).toBe(FRI)
    expect.soft(lit('Fri')).toBe('true')
    await press(tid('odl-save'))
    expect(live('Fri').oil).toEqual({ [FRI]: 1 })
    expect(OILLIST).toMatchObject({ from: MON, fresh: true })
    expect(lead()).toBe('Two is now a public holiday.')
    await press(tid('odl-later'))
    expect(OILLIST).toBeNull()
  })
  it('with nothing picked, the second’s list comes up at once, as ever', async () => {
    await doing(() => { file('Fri', 17); file('Mon', 20); ph(FRI, FRI, 'One') })
    await doing(() => ph(MON, MON, 'Two'))
    expect(OILLIST).toMatchObject({ from: MON, fresh: true })
    await press(tid('odl-later'))
    expect(OILLIST).toBeNull()
  })
  it('the second undone before the first closes: nothing opens for it', async () => {
    await doing(() => { file('Fri', 17); file('Mon', 20); ph(FRI, FRI, 'One') })
    await press(tid('odl-yes-' + live('Fri').iid))
    await doing(() => ph(MON, MON, 'Two'))
    await doing(() => globalUndoEngine().undo())
    await press(tid('odl-later'))
    expect([OILLIST, tid('win-oilday')]).toEqual([null, null])
  })
})
