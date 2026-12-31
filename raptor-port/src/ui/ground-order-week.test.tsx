// @vitest-environment jsdom
/* AN INPUT FILED FOR A WEEK THAT IS NOT ON SCREEN (D4882; engine/overlay.ts arrives, state/sched-commit.ts keepCame): its place is given as it comes, by
   that week's day as it then stands, and kept on the input till the day is saved; whoever opens the week finds it there, and nothing done since has moved it. In a file
   of its own: its inputs stay in another week. By the app's own controls. */
import { describe, expect, it } from 'vitest'
import { useMsqWorld } from '../test-support/msq-world'
import { as, FRI, meeting, plainDay, save, settle, useFriday } from '../test-support/waiting-doors'
import { DAYS } from '../engine/data'
import { INPUTS, idsOf } from '../engine/inputs'
import { drawnGround, ruledPlace } from '../engine/order'
import { CURWEEK } from '../engine/waves'
import { loadWeek } from '../state/store'
import { commitInput, draftOf } from './inputedit'
import { Whiteboard } from '../storage/whiteboard'
import { hydrate, wireRows, writeSeedRows } from '../state/persist'
import { setStoredRowProbe } from '../state/perms'
import { workedDays } from '../engine/weekctx'

useMsqWorld(); useFriday()
const fileAt = async (who: string[], title: string, t: string, iso: string) => {
  const s = +t.slice(0, 2) * 60 + +t.slice(3), draft = draftOf({ person: who[0], type: 'Meeting', title, date: 'Jul 24', yr: 2026, allday: false, s, e: s + 60, remarks: '' })
  expect(commitInput(null, { ...draft, start: iso, end: iso } as any, who)).toBe(true); await settle()
}
const retime = (t: string, title: string) => save({ sTime: t, eTime: `${String(+t.slice(0, 2) + 1).padStart(2, '0')}:00` }, title)

describe('filed for a week that is not on screen', () => {
  it('on a saved week the second arrival uses the first at its current time before either is saved on the day', async () => {
    plainDay(); as('saber', 7)
    const here = String(CURWEEK), next = async () => { loadWeek('20/07/2026'); await settle() }, back = async () => { loadWeek(here); await settle() }
    await next()
    const { press } = await import('../test-support/waiting-kit'), { type } = await import('../test-support/waiting-doors')
    const d = DAYS[FRI] as any
    d.ground = []
    for (const [title, time] of [['EARLY', '07:00'], ['LATE', '16:00']] as const) {
      press({ gradd: String(FRI) }); await settle(); const key = 'gr:' + FRI + '.' + (d.ground.length - 1)
      await type(key + '.prog', title); await type(key + '.str', time)
    }
    await back()
    await fileAt(['pike'], 'Review', '09:00', '2026-07-24'); await retime('14:00', 'Review')
    await fileAt(['badger'], 'Lunch', '11:00', '2026-07-24'); await retime('08:00', 'Review'); await next()
    const names = () => drawnGround(DAYS[FRI]).map(x => x.row.prog).join(' ')
    expect(names()).toBe('EARLY LUNCH REVIEW LATE')
    await back()
  })
  it.each([false, true])('arriving while others are off on a closed week, saved first %s', async saved => {
    plainDay(); as('saber', 7)
    const here = String(CURWEEK), open = async (key: string) => { loadWeek(key); await settle() }
    const fri = '2026-08-07', thu = '2026-08-06', next = '03/08/2026'
    const put = (name: string, start: string) => save({ start, end: start }, name)
    try {
      await fileAt(['pike'], 'Review', '09:00', fri); await fileAt(['hunter'], 'Safety', '09:45', fri)
      if (saved) {
        const { press } = await import('../test-support/waiting-kit'), { type } = await import('../test-support/waiting-doors')
        await open(next); press({ gradd: String(FRI) }); await settle(); await type('gr:' + FRI + '.2.prog', 'LAST'); await open(here)
      }
      await put('Review', thu); await put('Safety', thu); await fileAt(['badger'], 'Lunch', '09:30', fri)
      await put('Review', fri); await put('Safety', fri); await retime('14:00', 'Review'); await open(next)
      expect(drawnGround(DAYS[FRI]).map(x => x.row.prog).join(' ')).toBe('REVIEW LUNCH SAFETY' + (saved ? ' LAST' : ''))
    } finally { await open(here) }
  })
  it.each([false, true])('fresh demo: change the 20 July appointment for Vegas from 10:00 to 17:00, week open %s', async opened => {
    as('saber', 7)
    const here = String(CURWEEK), week = '20/07/2026', go = async (key: string) => { loadWeek(key); await settle() }
    const names = () => drawnGround(DAYS[0]).map(x => x.row.src || x.row.prog)
    try {
      await go(week)
      const r = INPUTS.find((x: any) => x.date === 'Jul 20' && x.type === 'Appointment' && idsOf(x).includes('vegas'))
      expect(r).toBeTruthy()
      const before = names()
      expect(before).toContain(r.iid); expect(before).toContain('AIRCREW ADMIN')
      if (!opened) await go(here)
      expect(commitInput(r, { ...draftOf(r), sTime: '17:00', eTime: '18:00' } as any, ['vegas'])).toBe(true); await settle()
      if (!opened) await go(week)
      expect(DAYS[0].ground.find((g: any) => g.src === r.iid).str).toBe('17:00')
      expect(names()).toEqual(before)
    } finally { await go(here) }
  })
  it('on an unopened day, given a new time, then away and back before a day save: at the new time, under the later one', async () => {
    plainDay(); as('saber', 7)
    const here = String(CURWEEK)
    await fileAt(['pike'], 'Review', '09:00', '2026-08-07'); await fileAt(['badger'], 'Lunch', '11:00', '2026-08-07')
    await retime('14:00', 'Review')
    for (const start of ['2026-08-06', '2026-08-07']) await save({ start, end: start }, 'Review')
    loadWeek('03/08/2026'); await settle()
    const seen = drawnGround(DAYS[FRI]).map(x => x.row.prog).join(' ')
    loadWeek(here); await settle()
    expect(seen).toBe('LUNCH REVIEW')
  })
  it('after another there got a new time: each stands where the day had its time as it was filed, and stays there through new times and the week left and opened again', async () => {
    plainDay(); as('saber', 7)
    const here = String(CURWEEK), next = async () => { loadWeek('20/07/2026'); await settle() }, back = async () => { loadWeek(here); await settle() }
    await fileAt(['pike'], 'Review', '09:00', '2026-07-24'); await retime('14:00', 'Review'); await fileAt(['badger'], 'Lunch', '11:00', '2026-07-24')
    expect([meeting('Review').came, meeting('Lunch').came].every(Boolean)).toBe(true)
    await next()
    const list = () => drawnGround(DAYS[FRI]).map(x => x.row), names = () => list().map((r: any) => r.prog).join(' ')
    const l = list(), lunch = l.find((r: any) => r.prog === 'LUNCH'), review = l.find((r: any) => r.prog === 'REVIEW'), rest = l.filter((r: any) => r !== lunch)
    expect([!!lunch, !!review]).toEqual([true, true])
    /* Lunch: by the list as it stood when it was filed, Review in it at 14:00; Review: where its 09:00 put it, not moved by the 14:00 */
    expect(l.indexOf(lunch)).toBe(ruledPlace(rest, lunch))
    expect(rest.indexOf(review)).toBe(ruledPlace(rest.filter((r: any) => r !== review), { ...review, str: '09:00' }))
    const was = names()
    await retime('07:00', 'Review'); await retime('16:00', 'Lunch'); expect(names()).toBe(was)
    await back(); await next(); expect(names()).toBe(was)
    await back()
  })
})

it('ALL AVAIL and named again on an unopened day, a reload between: the input as it was, and at the time it has', async () => {
  plainDay(); as('saber', 7)
  const wb = new Whiteboard(); wireRows(wb); writeSeedRows(wb)
  try {
    const friday = '2026-08-07'
    await fileAt(['pike'], 'Review', '09:00', friday)
    await fileAt(['badger'], 'Lunch', '11:00', friday)
    const id = String(meeting().iid)
    await retime('14:00', 'Review')
    await save({}, 'Review', ['allavail'])
    const list = () => drawnGround(workedDays('03/08/2026')[FRI]).map(x => x.row.prog).join(' '), was = JSON.parse(wb.get('inputs', id)!)
    expect(list()).toBe('LUNCH')
    hydrate(wb); expect(JSON.parse(JSON.stringify(meeting()))).toEqual(was); expect(list()).toBe('LUNCH')
    await save({}, 'Review', ['pike'])
    expect(list()).toBe('LUNCH REVIEW'); hydrate(wb); expect(list()).toBe('LUNCH REVIEW')
  } finally { setStoredRowProbe(null) }
})
