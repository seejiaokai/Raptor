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
    expect(lines()).toEqual([[expect.stringMatching(/^\S+ · Unav meet$/), 'his own now — 10:00–11:00', 'under Unavailable → on the programme']])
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

/* the first fix round read again (read 2, 24 Dec 26): the number was right in each, the words or the tap were not */
describe('an input taken off the programme names who was on it as the day went out (D114)', () => {
  it('its one person replaced first: the one who was on it, never the one who was not', () => {
    expect(after(() => { swap('one', 'bane', 'yeti'); rec('one').acc = 'r' })).toHaveLength(1)
    expect(lines()).toEqual([['Ranger · Dentist', 'on the programme → taken off']])
  })
  it('one of its people out first: he is still named', () => {
    expect(after(() => { take('many', 'pike'); rec('many').acc = 'r' })).toHaveLength(1)
    expect(lines()).toEqual([['Safety brief · 3 people', expect.stringContaining('Nomad'), 'on the programme → taken off']])
  })
  it('one put in first: he was never on it', () => {
    expect(after(() => { put('one', 'yeti'); rec('one').acc = 'r' })).toHaveLength(1)
    expect(lines()).toEqual([['Ranger · Dentist', 'on the programme → taken off']])
  })
})
describe('a line calls an input what it is to the person it is about', () => {
  it('a part of his own keeps its own kind where the shared leave is changed to another (D736)', () => {
    expect(after(() => { own('leave', 'romeo'); rec('leave').type = 'OL' })).toHaveLength(2)
    expect(lines()).toContainEqual(['Rebel · LL', 'his own now — 08:00–12:00'])
  })
  it('and its own title', () => {
    expect(after(() => { own('many', 'pike', { s: 730, e: 790 }); rec('many').title = 'Review' })).toHaveLength(2)
    expect(lines()).toContainEqual(['Nomad · Safety brief', 'his own now — 12:10–13:10'])
  })
  it('a leave moved off the day and changed in kind keeps the name the day printed', () => {
    expect(after(() => { Object.assign(rec('l1'), { type: 'OL', date: 'Jul 16' }) }, () => { inputs.push(input('l1', ['yeti'], { type: 'LL', title: '', acc: '', allday: true })) })).toHaveLength(1)
    expect(lines()).toEqual([['Bolt · LL', 'moved off this day']])
  })
})
describe('the tap on a person put into a list goes to him, not to the first in it', () => {
  it('added to a programme row, or put there for another', () => {
    after(() => { wed().allhands[0].who.push('bane') })
    expect(taps()).toEqual(['a:2.0.2'])
    after(() => { wed().allhands[0].who[1] = 'bane' })
    expect(taps()).toEqual(['a:2.0.1'])
  })
  it('added to a desk\'s extras', () => {
    after(() => { wed().dutywaves[0].rows[0].more.push('bane') }, () => { wed().dutywaves[0].rows[0].more = ['chaps'] })
    expect(taps()).toEqual(['d:2.0.0.x1'])
  })
  it('carried there from an input', () => {
    after(() => { take('many', 'pike'); wed().allhands[0].who.push('pike') })
    expect(taps()).toEqual(['a:2.0.2'])
  })
})
describe('a person\'s own part is one act, his line, whatever else became of the input (D736, D4165; read 2)', () => {
  /* a leave filed by hand comes first in the list, at a moment of its own */
  const again = (people: string[], over: any = {}) => inputs.unshift(input('again', people, { type: 'LL', allday: true, acc: '', title: '', endDate: 'Jul 16', at: 99, ...over }))
  const gone = (iid: string) => inputs.splice(inputs.indexOf(rec(iid)), 1)
  const his = ['Rebel · LL', 'his own now — 08:00–12:00']
  it('on a day that earns, what the day earns rides his line: 1 (D114, D45)', () => {
    expect(after(() => { own('un', 'wolf') }, undefined, true)).toHaveLength(1)
    expect(lines()).toEqual([[expect.stringMatching(/ · Unav meet$/), 'his own now — 08:00–12:00', 'what the day earns changes with it']])
  })
  it('the shared leave deleted and filed again by hand for the others: his part is the 1 change', () => {
    expect(after(() => { own('leave', 'romeo'); gone('leave'); again(['slash', 'ignite']) })).toHaveLength(1)
    expect(lines()).toEqual([his])
  })
  it('filed again a day shorter: 2', () => {
    expect(after(() => { own('leave', 'romeo'); gone('leave'); again(['slash', 'ignite'], { endDate: undefined }) })).toHaveLength(2)
    expect(lines()).toContainEqual(his)
  })
  it('its first person has the part, the shared leave is deleted and he files another: 3, wherever the new one stands in the list', () => {
    const act = () => { const o = own('leave', 'slash'); if (o.iid === 'leave') throw new Error('the part took the shared record'); gone('leave'); again(['slash'], { allday: false, s: 800, e: 900 }) }
    expect(after(act)).toHaveLength(3)
    const first = lines()
    expect(after(() => { act(); inputs.push(inputs.shift()) })).toHaveLength(3)
    expect(lines()).toEqual(first)
    expect(JSON.stringify(first)).toMatch(/deleted/)
    expect(JSON.stringify(first)).toMatch(/his own now/)
    expect(JSON.stringify(first)).not.toMatch(/taken out/)
  })
  it('his part made another kind of leave: still 1, the kind on his line', () => {
    expect(after(() => { own('leave', 'romeo', { type: 'OL' }) })).toHaveLength(1)
    expect(lines()).toEqual([[expect.stringMatching(/^Rebel · /), 'his own now — 08:00–12:00', 'LL → OL']])
  })
  it('the shared leave made another kind, then his part cut from it: 2', () => {
    expect(after(() => { rec('leave').type = 'OL'; own('leave', 'romeo') })).toHaveLength(2)
  })
  it('the shared sick leave deleted and its other person filed on another kind, one edit: 2, his part one of them, its kind kept', () => {
    expect(after(() => { own('sick', 'ammo'); gone('sick'); inputs.unshift(input('b', ['chaps'], { type: 'ATT B', allday: true, acc: '', title: '', at: 98 })) },
      () => { inputs.push(input('sick', ['chaps', 'ammo'], { type: 'ATT C', allday: true, acc: '', title: '' })) })).toHaveLength(2)
    expect(lines()).toEqual([['Cinder · ATT C', 'his own now — 08:00–12:00'], ['Forge · ATT B', 'ATT C → ATT B']])
  })
  it('his part put on the programme says where it now stands (D114)', () => {
    expect(after(() => { own('un', 'wolf', { s: 840, e: 900, acc: 'g' }) })).toHaveLength(1)
    expect(lines()).toEqual([[expect.stringMatching(/ · Unav meet$/), 'his own now — 14:00–15:00', 'under Unavailable → on the programme']])
  })
})
