// @vitest-environment jsdom
/* "TO GO OUT", ONE LINE A UNIT, ON THE EDITS THE BLIND READS FOUND WRONG ([DRAFT-COUNT-HANDOVER] step 2, read 1, 24 Dec 26). With
   the switch on (engine/unitswitch.ts), each act below hid a change, named the wrong place or person, or tapped to the wrong
   one. Each failed before its fix. The number itself: engine/unitswitch.test.ts. */
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest'
import { DAYS } from '../engine/data'
import { HOOKS } from '../engine/hooks'
import { INPUTS } from '../engine/inputs'
import { ownInputOf } from '../engine/inputown'
import { dayPendingItems, itemCounts } from '../engine/publish'
import { setUnitsV2ForTest } from '../engine/unitswitch'
import { setSession } from '../state/auth'
import { CURPAGE, setPage } from '../state/view'
import { clearWorld, input, land, plainDay, publishWed, setPeople, WED } from '../testing/pendworld'
import { pendKeysFor, pendListHTML } from './pendlist'

const inputs = INPUTS as any[]
const wed = (): any => DAYS[WED]
const rec = (iid: string) => inputs.find(r => r.iid === iid)
const flight = () => wed().waves[0].formations[0]
const inNow = (iid: string): string[] => rec(iid).people.map((x: any) => x.p)
const take = (iid: string, p: string) => setPeople(rec(iid), inNow(iid).filter(x => x !== p))
const put = (iid: string, p: string) => setPeople(rec(iid), [...inNow(iid), p])
const swap = (iid: string, out: string, came: string) => setPeople(rec(iid), inNow(iid).map(x => x === out ? came : x))
/* a time typed on one man's row of the Unavailable list: a part of his own (engine/inputown.ts) */
const own = (iid: string, p: string, over: any = {}) => Object.assign(ownInputOf(rec(iid), p), { allday: false, s: 480, e: 720 }, over)

/* published: a dentist for one, a briefing for three, a leave for three over two days, a meeting for three under Unavailable */
function published(before: () => void = () => {}, earns = false) {
  clearWorld()
  plainDay()
  if (earns) {
    HOOKS.oilDayISO = (di: number) => ['2026-07-13', '2026-07-14', '2026-07-15', '2026-07-16', '2026-07-17', '2026-07-18', '2026-07-19'][di] as string
    HOOKS.oilEarningDay = (di: number) => di === WED
    HOOKS.oilSentinel = () => ['yeti', 'ammo']
  }
  inputs.push(input('one', ['bane'], { title: 'Dentist' }), input('many', ['pike', 'split', 'rocky'], { title: 'Safety brief', s: 720, e: 780 }),
    input('leave', ['slash', 'romeo', 'ignite'], { type: 'LL', allday: true, acc: '', title: '', endDate: 'Jul 16' }),
    input('un', ['drill', 'wolf', 'glass'], { title: 'Unav meet', acc: 'u', s: 840, e: 900 }))
  before()
  land()
  publishWed()
}
const drawn = () => { const d = document.createElement('div'); d.innerHTML = pendListHTML(WED); return [...d.querySelectorAll('.pl-item')] }
/* the place, the people under it, then each changed box as a person reads it */
const lines = () => drawn().map(l => [l.querySelector('.pl-where')!.textContent, l.querySelector('.pl-names')?.textContent, ...[...l.querySelectorAll('.pl-chg')].map(c => c.textContent)].filter(Boolean)).sort()
const taps = () => drawn().map(l => (pendKeysFor(l as any) || [])[0])
function after(act: () => void, before?: () => void, earns = false) {
  published(before, earns)
  act()
  land()
  setUnitsV2ForTest(true)
  return dayPendingItems(WED) as any[]
}

let days0: string, inputs0: string, page0: any
beforeAll(() => { days0 = JSON.stringify(DAYS); inputs0 = JSON.stringify(INPUTS); page0 = CURPAGE; setSession({ user: 'ad', role: 'admin' } as any); setPage('editsched') })
afterEach(() => setUnitsV2ForTest(null))
afterAll(() => {
  clearWorld()
  DAYS.length = 0; JSON.parse(days0).forEach((d: any) => DAYS.push(d))
  inputs.length = 0; JSON.parse(inputs0).forEach((r: any) => inputs.push(r))
  setPage(page0); setSession(null as any)
})

describe('a person given his own part of an input (D736)', () => {
  it('and put on a jet: both are said, 2 (D736, D4165)', () => {
    expect(after(() => { own('leave', 'romeo'); flight().aircraft[0].w = 'romeo' })).toHaveLength(2)
    expect(lines()).toEqual([['Rebel · LL', 'his own now — 08:00–12:00'], ['VL BFM · #1 RCP', 'Rebel']])
  })
  it('two of them on two jets: 4', () => {
    expect(after(() => { own('leave', 'romeo'); own('leave', 'ignite'); flight().aircraft[0].w = 'romeo'; flight().aircraft[1].p = 'ignite' })).toHaveLength(4)
  })
  it('and taken off the jet he was on: the seat he left is named', () => {
    expect(after(() => { own('leave', 'romeo'); flight().aircraft[0].w = '' }, () => { flight().aircraft[0].w = 'romeo' })).toHaveLength(2)
    expect(lines()).toEqual([['Rebel · LL', 'his own now — 08:00–12:00'], ['VL BFM · #1 RCP', 'Rebel → taken off']])
  })
  it('that lands on the programme: 1, his alone, and nothing is said of the others', () => {
    expect(after(() => { own('un', 'wolf', { s: 600, e: 660, acc: 'g' }) })).toHaveLength(1)
    expect(lines()).toEqual([[expect.stringMatching(/^\S+ · Unav meet$/), 'his own now — 10:00–11:00']])
  })
  it('that lands on the programme, the shared one re-timed: 2, and no row is called added in the split', () => {
    const items = after(() => { own('un', 'wolf', { s: 600, e: 660, acc: 'g' }); rec('un').s = 850 })
    expect(itemCounts(items)).toMatchObject({ total: 2, inp: 2, add: 0 })
  })
  it('and the shared one taken off: 2, as where it is deleted (D114, D174)', () => {
    expect(after(() => { own('un', 'wolf', { s: 600, e: 660 }); inputs.splice(inputs.indexOf(rec('un')), 1) })).toHaveLength(2)
    expect(after(() => { own('un', 'wolf', { s: 600, e: 660 }); rec('un').acc = 'r' })).toHaveLength(2)
    expect(JSON.stringify(lines())).toMatch(/under Unavailable → taken off/)
    expect(JSON.stringify(lines())).toMatch(/his own now — 10:00–11:00/)
  })
})
describe('a person moved between two inputs, one of them new to the day (D109)', () => {
  it('taken out of a meeting and another filed for him: what he left and what he joined are both named', () => {
    expect(after(() => { take('many', 'pike'); inputs.push(input('nw', ['pike'], { title: 'Interview', s: 900, e: 930, at: 50 })) })).toHaveLength(2)
    expect(lines()).toContainEqual(['Nomad', 'Safety brief → Interview'])
  })
  it('into one moved onto the day', () => {
    after(() => { take('many', 'pike'); rec('later').date = 'Jul 15'; put('later', 'pike') }, () => { inputs.push(input('later', ['drill'], { title: 'Later', date: 'Jul 17' })) })
    expect(lines()).toContainEqual(['Nomad', 'Safety brief → Later'])
  })
})
describe('what a line says of an input', () => {
  it('one person out, then the input taken off the programme: the line says taken off (D114)', () => {
    expect(after(() => { take('many', 'pike'); rec('many').acc = 'r' })).toHaveLength(1)
    expect(JSON.stringify(lines())).toMatch(/on the programme → taken off/)
  })
  it('its row arriving on the day, moved from another, one replaced: 2, and the row\'s own line says so', () => {
    const items = after(() => { rec('trip').date = 'Jul 15'; swap('trip', 'taipan', 'yeti') }, () => { inputs.push(input('trip', ['stiff', 'taipan', 'pump'], { title: 'Course work', s: 900, e: 960, date: 'Jul 14', endDate: 'Jul 16' })) })
    expect(items).toHaveLength(2)
    expect(JSON.stringify(lines())).not.toMatch(/"changed"/)
  })
  it('the only person replaced on a day that earns: what the day earns is still said (D45)', () => {
    expect(after(() => swap('one', 'bane', 'drill'), undefined, true)).toHaveLength(1)
    expect(lines()).toEqual([['Dentist', expect.stringMatching(/ replaces Ranger$/), 'what the day earns changes with it']])
  })
  it('a replacement under Unavailable taps to the one put in, not to the first still there', () => {
    expect(after(() => swap('un', 'glass', 'yeti'))).toHaveLength(1)
    expect(taps()).toEqual(['iu:un~yeti'])
  })
  it('a person carried from a jet to an input with no row taps to him', () => {
    expect(after(() => { flight().aircraft[1].w = ''; put('un', 'yeti') })).toHaveLength(1)
    expect(taps()).toEqual(['iu:un~yeti'])
  })
})
it('a flight\'s area and its time, and a jet\'s own area, are called that (D4199)', () => {
  after(() => { Object.assign(flight(), { area: 'D1', atime: '09:20-09:50' }); flight().aircraft[0].area = 'D2'; flight().aircraft[1].area = 'D3' })
  const said = JSON.stringify(lines())
  expect(said).not.toMatch(/Schedule/)
  expect(said).toMatch(/Area · D1/)
  expect(said).toMatch(/#1 area · D2/)
  expect(said).toMatch(/#2 area · D3/)
  expect(said).toMatch(/Area time · 09:20/)
})
