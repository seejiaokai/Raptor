// @vitest-environment jsdom
/* THE OIL LIST SAYS THE DAYS IT ANSWERS (a blind reader of the fixes of 22 Dec 26 — Astra y1's findings 2 and 3). Its title
   stopped 400 days into its run while Save answered the days past that; and a weekend day that is a public holiday of its own
   stood under the Friday's name. The title, the name and what Save answers are the list's whole run (D783, D818). */
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { PID, withThird } from '../test-support/msq-world'
import { app, doing, guardTeardown, press, tid } from '../test-support/msq-guard-testkit'
import { DAYS } from '../engine/data'
import { INPUTS } from '../engine/inputs'
import { dayCurVer, resetSched, setDayApproved, signOf } from '../engine/publish'
import { NOTICES, noticeRun } from '../state/notices'
import { loadWeek } from '../state/store'
import { afterSchedMutate, setPage } from '../state/view'
import { holidayAdd, holidayChange, holidayRemove } from '../leavewar/state/store'
import { holidayOwnNameOf, holidaysIn, oilAskPlan } from '../leavewar/sync'
import { commitInput, draftOf } from './inputedit'
import { routeClick } from './interactions'
import { OILLIST, setOilList } from './pops'

withThird()
afterEach(guardTeardown)
const THU = '2026-07-16', FRI = '2026-07-17', SAT = '2026-07-18', MON = '2026-07-20'
const live = (t: string) => INPUTS.find((r: any) => r.title === t) as any
const file = (title: string, date: string, endDate?: string, yr = 2026) =>
  expect(commitInput(null, draftOf({ person: PID.saber, type: 'Duty', title, date, ...(endDate ? { endDate } : {}), yr, allday: true, remarks: '' }), [PID.saber])).toBe(true)
const ph = (from: string, to = from, name = 'Trip') => expect(holidayAdd({ kind: 'ph', name, from, to }).ok).toBe(true)
const shorten = (from: string, name: string, to = from) => expect((holidayChange(holidaysIn('2026').find(x => x.from === from)! as any, { kind: 'ph', name, from, to }) as any).ok).toBe(true)
const lead = () => tid('odl-lead')?.textContent ?? null
const shown = () => tid('win-oilday')?.textContent ?? ''
const yesToAll = async () => { await press(tid('odl-yesall')); await press(tid('odl-save')) }
beforeEach(async () => { await app('saber'); await doing(() => { INPUTS.length = 0; NOTICES.splice(0); setOilList(null) }) })

describe('a run of more than 400 days', () => {
  const A = '2026-07-15', B = '2027-08-26'
  it('a meeting of thirteen months put back by Restore Original: the title names both the dates Yes to all answers', async () => {
    await doing(() => {
      loadWeek('13/07/2026')
      resetSched()
      Object.assign(DAYS[2], { waves: [], sims: {}, dutywaves: [], ground: [], notes: [], allhands: [] })
      afterSchedMutate(); setPage('editsched')
      const row = { person: PID.saber, type: 'Meeting', title: 'Long', date: 'Jul 15', endDate: 'Aug 26 2027', yr: 2026, allday: true, remarks: '' }
      /* its weekends and holidays answered No already: only the two days made holidays below are open */
      const oil = Object.fromEntries(oilAskPlan(row).map(p => [p.iso, 0]))
      expect(commitInput(null, draftOf(row), [PID.saber], { oil })).toBe(true)
      Object.assign(signOf(2), { cur: 'ignite', sked: 'bane', plan: 'stiff', appr: 'pump' })
      setDayApproved(2, true)
      const ver = String(dayCurVer(2))
      const click = (data: Record<string, string>) => {
        const b = document.createElement('button')
        Object.assign(b.dataset, data)
        document.body.appendChild(b)
        routeClick({ target: b, stopPropagation() {}, preventDefault() {} } as any)
        b.remove()
      }
      click({ acc: 'x', accd: '2', acck: live('Long').iid })
      expect(live('Long').acc, 'the premise: off the programme').not.toBe('g')
      ph(A, A, 'First'); ph(B, B, 'Last')
      setOilList(null)
      for (let i = 0; i < 2 && live('Long').acc !== 'g'; i++) click({ restore: '2', rver: ver })
      expect(live('Long').acc, 'the premise: put back').toBe('g')
    })
    expect(OILLIST).toMatchObject({ from: A, to: B })
    const said = shown()
    await yesToAll()
    expect([live('Long').oil[A], live('Long').oil[B]]).toEqual([1, 1])
    expect.soft(said).toContain('OIL — ' + noticeRun(A, B))
    expect.soft(said, 'one day’s name over the other’s').not.toContain('Public holiday · First')
  })
  /* (the demo's own holidays between the two are taken off first, or theirs would be the names that differ) */
  it.each([['First', 'Last', ''], ['Trip', 'Trip', 'Trip']])('two inputs, one at each end, on the holidays %s and %s: the title is the whole run, and the name is read over all of it', async (one, two, name) => {
    await doing(() => {
      for (const y of ['2026', '2027']) for (let h; (h = holidaysIn(y).find(x => x.kind === 'ph'));) expect(holidayRemove(h as any).ok).toBe(true)
      file('Near', 'Jul 15'); file('Far', 'Aug 26', undefined, 2027); ph(A, A, one); ph(B, B, two); setOilList({ from: A, to: B, name: one, unit: 'u142' })
    })
    const said = shown()
    await yesToAll()
    expect([live('Near').oil, live('Far').oil]).toEqual([{ [A]: 1 }, { [B]: 1 }])
    expect.soft(said).toContain('OIL — ' + noticeRun(A, B))
    if (name) expect.soft(said).toContain('Public holiday · ' + name)
    else expect.soft(said).not.toContain('Public holiday ·')
  })
})

describe('the name is the one every public holiday of the run shares, weekend days with one of their own included', () => {
  it('a Friday and a Saturday holiday of different names: neither name is said, on the heading or the first line', async () => {
    await doing(() => { file('Two', 'Jul 17', 'Jul 18'); ph(FRI, SAT, 'Friday') })
    expect(shown()).toContain('Public holiday · Friday')
    await doing(() => shorten(FRI, 'Friday'))
    await doing(() => ph(SAT, SAT, 'Saturday'))
    expect(OILLIST).toMatchObject({ from: FRI, to: SAT })
    expect([FRI, SAT].map(d => holidayOwnNameOf('u142', d))).toEqual(['Friday', 'Saturday'])
    expect.soft(shown()).toContain('Public holiday')
    expect.soft(shown()).not.toContain('Public holiday ·')
    expect.soft(lead()).toBe('Fri 17 – Sat 18 Jul are now public holidays.')
    await yesToAll()
    expect(live('Two').oil).toEqual({ [FRI]: 1, [SAT]: 1 })
  })
  it.each([
    ['a named Friday, an unnamed Saturday', FRI, 'Trip', SAT, ''],
    ['an unnamed Friday, a named Saturday', FRI, '', SAT, 'Trip'],
    ['a named Thursday, an unnamed Friday', THU, 'Trip', FRI, ''],
  ])('%s: no name is said', async (_, a, one, b, two) => {
    await doing(() => { file('Two', a === THU ? 'Jul 16' : 'Jul 17', b === SAT ? 'Jul 18' : 'Jul 17'); ph(a, a, one); ph(b, b, two); setOilList({ from: a, to: b, name: one, unit: 'u142' }) })
    expect(shown()).toContain('Public holiday')
    expect(shown()).not.toContain('Public holiday ·')
  })
  it('one holiday from Friday to Monday keeps its name over the weekend inside it', async () => {
    await doing(() => { file('Long', 'Jul 17', 'Jul 20'); ph(FRI, MON) })
    expect(shown()).toContain('OIL — Fri 17 – Mon 20 Jul')
    expect(shown()).toContain('Public holiday · Trip')
    expect(lead()).toBe('Trip is now a public holiday.')
  })
  it('an ordinary weekend beside a named Friday is no holiday, and takes no name away', async () => {
    await doing(() => { file('Two', 'Jul 17', 'Jul 18'); ph(FRI); setOilList({ from: FRI, to: SAT, name: 'Trip', unit: 'u142' }) })
    expect(shown()).toContain('OIL — Fri 17 – Sat 18 Jul')
    expect(shown()).toContain('Public holiday · Trip')
  })
})
