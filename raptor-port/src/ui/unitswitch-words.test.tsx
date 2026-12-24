// @vitest-environment jsdom
/* "TO GO OUT", ONE LINE A UNIT: EVERY KIND OF LINE, ITS WORDS, ITS PLACE'S NAME AND ITS TAP ([DRAFT-COUNT-HANDOVER] step 2, the
   first fix round, 24 Dec 26; the switch on, engine/unitswitch.ts). What the blind reads found wrong is in
   unitswitch-lines.test.tsx; this holds the rest of each class, and the faults their planted breaks showed no test saw. */
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { canonicalContent } from '../engine/canonical'
import { DAYS } from '../engine/data'
import { HOOKS } from '../engine/hooks'
import { INPUTS } from '../engine/inputs'
import { ownInputOf } from '../engine/inputown'
import { PEOPLE } from '../engine/people'
import { dayPendingItems, itemCounts, pendingInputIds } from '../engine/publish'
import { aspectOf } from '../engine/units'
import { setUnitsV2ForTest } from '../engine/unitswitch'
import { setSession } from '../state/auth'
import { CURPAGE, setPage } from '../state/view'
import { clearWorld, input, land, plainDay, publishWed, setPeople, WED } from '../testing/pendworld'
import { lineHTML, pendItemWords, pendKeysFor, pendListHTML } from './pendlist'

const inputs = INPUTS as any[]
const wed = (): any => DAYS[WED]
const rec = (iid: string) => inputs.find(r => r.iid === iid)
const flight = (i = 0) => wed().waves[0].formations[i]
const inNow = (iid: string): string[] => rec(iid).people.map((x: any) => x.p)
const take = (iid: string, p: string) => setPeople(rec(iid), inNow(iid).filter(x => x !== p))
const put = (iid: string, p: string) => setPeople(rec(iid), [...inNow(iid), p])
const gone = (iid: string) => { inputs.splice(inputs.indexOf(rec(iid)), 1) }
/* a time typed on one man's row (engine/inputown.ts); its id is made one the same every time */
const own = (iid: string, p: string, over: any = {}) => { const r = Object.assign(ownInputOf(rec(iid), p), { allday: false, s: 480, e: 720 }, over); if (r !== rec(iid)) r.iid = 'own-' + p; return r }
const LEAVE = { allday: true, acc: '', title: '' }

function published(before: () => void = () => {}, earns = false) {
  clearWorld()
  plainDay()
  if (earns) {
    HOOKS.oilDayISO = (di: number) => '2026-07-' + (13 + di)
    HOOKS.oilEarningDay = (di: number) => di === WED
    HOOKS.oilSentinel = () => ['yeti', 'ammo']
  }
  inputs.push(input('one', ['bane'], { title: 'Dentist', at: 2 }), input('many', ['pike', 'split', 'rocky'], { title: 'Safety brief', s: 720, e: 780, at: 3 }),
    input('leave', ['slash', 'romeo', 'ignite'], { type: 'LL', ...LEAVE, endDate: 'Jul 16', at: 4 }),
    input('un', ['drill', 'wolf', 'glass'], { title: 'Unav meet', acc: 'u', s: 840, e: 900, at: 5 }),
    input('od', ['stiff', 'taipan', 'pump'], { type: 'OD', odGround: true, title: '', s: 840, e: 900, at: 6 }),
    input('sick', ['chaps', 'ammo'], { type: 'ATT C', ...LEAVE, endDate: 'Jul 17', at: 7 }))
  before()
  land()
  publishWed()
}
const drawn = () => { const d = document.createElement('div'); d.innerHTML = pendListHTML(WED); return [...d.querySelectorAll('.pl-item')] }
const lines = () => drawn().map(l => [l.querySelector('.pl-where')!.textContent, l.querySelector('.pl-names')?.textContent, ...[...l.querySelectorAll('.pl-chg')].map(c => c.textContent)].filter(Boolean)).sort()
/* each line's name and where its tap goes first */
const taps = () => Object.fromEntries(drawn().map(l => [l.querySelector('.pl-where')!.textContent, (pendKeysFor(l as any) || [])[0]]))
function after(act: () => void, before?: () => void, earns = false) {
  published(before, earns)
  act()
  land()
  setUnitsV2ForTest(true)
  return dayPendingItems(WED) as any[]
}
const said = (act: () => void, before?: () => void, earns = false) => { after(act, before, earns); return lines() }

let days0: string, inputs0: string, page0: any
beforeAll(() => { days0 = JSON.stringify(DAYS); inputs0 = JSON.stringify(INPUTS); page0 = CURPAGE; setSession({ user: 'ad', role: 'admin' } as any); setPage('editsched') })
afterEach(() => setUnitsV2ForTest(null))
afterAll(() => {
  clearWorld()
  DAYS.length = 0; JSON.parse(days0).forEach((d: any) => DAYS.push(d))
  inputs.length = 0; JSON.parse(inputs0).forEach((r: any) => inputs.push(r))
  setPage(page0); setSession(null as any)
})

describe('a person\'s own part (D736): one line, his alone, whatever else happens', () => {
  it('the shared input deleted or moved off the day, he its first person or not: it is said for the others, his part for him', () => {
    const his = ['Blade · LL', 'his own now — 08:00–12:00'], left = ['LL · 2 people', 'Rebel, Torch']
    expect(said(() => { own('leave', 'slash'); gone('leave') })).toEqual([his, [...left, 'deleted']])
    expect(said(() => { own('leave', 'slash'); rec('leave').date = 'Jul 16' })).toEqual([his, [...left, 'moved off this day']])
    expect(said(() => { own('leave', 'romeo'); gone('leave') })).toEqual([['LL · 2 people', 'Blade, Torch', 'deleted'], ['Rebel · LL', 'his own now — 08:00–12:00']])
    /* two of them: the one left is named alone */
    expect(said(() => { own('leave', 'slash'); own('leave', 'romeo'); gone('leave') })).toEqual([his, ['Rebel · LL', 'his own now — 08:00–12:00'], ['Torch · LL', 'deleted']])
    expect([...pendingInputIds(WED)].sort(), 'their rows keep the waiting mark (D1784)').toEqual(['leave', 'own-romeo', 'own-slash'])
  })
  it('a meeting on the programme deleted, he now on a jet: the seat, his part and the meeting', () => {
    expect(said(() => { own('many', 'split'); gone('many'); flight().aircraft[0].w = 'split' })).toEqual([
      ['Safety brief · 2 people', 'Hex, Nomad', 'on the programme → deleted'], ['VL BFM · #1 RCP', 'Vandal'], ['Vandal · Safety brief', 'his own now — 08:00–12:00']])
  })
  it('put into another input, one there already or one filed for him: 2, neither end of his part taken by it (D109)', () => {
    const his = ['Rebel · LL', 'his own now — 08:00–12:00']
    expect(said(() => { own('leave', 'romeo'); put('many', 'romeo') })).toEqual([his, ['Rebel · Safety brief', 'added']])
    expect(said(() => { own('leave', 'romeo'); inputs.push(input('nw', ['romeo'], { title: 'Interview', at: 50 })) })).toEqual([['Rebel · Interview', 'not on the programme → on the programme'], his])
  })
  it('someone else put in where he was: 2, and he is not replaced', () => {
    expect(said(() => { own('un', 'wolf'); put('un', 'yeti') })).toEqual([['Bolt · Unav meet', 'added'], ['Static · Unav meet', 'his own now — 08:00–12:00']])
  })
  it('an overseas duty on the Ground Programme, his remark alone: 1, the remark said, its tap his own row', () => {
    const items = after(() => { own('od', 'taipan', { s: 840, e: 900, remarks: 'By car' }) })
    expect(itemCounts(items)).toMatchObject({ total: 1, inp: 1, add: 0 })
    expect(lines()).toEqual([['Cobra · OD', 'his own now — 14:00–15:00', 'Remarks · (no remarks) → “By car”']])
    const row = wed().ground.findIndex((g: any) => g.src === 'own-taipan')
    expect(row).toBeGreaterThan(-1)
    expect(taps()).toEqual({ 'Cobra · OD': `g:${WED}.${row}` })
    expect(items[0].jump, 'his cell, then his row').toEqual([`g:${WED}.${row}`, `gr:${WED}.${row}.prog`])
  })
  it('the duty rejected as well: 2, "taken off" for the two still in it', () => {
    expect(said(() => { own('od', 'taipan'); rec('od').acc = 'r' })).toEqual([['Cobra · OD', 'his own now — 08:00–12:00'], ['OD · 2 people', 'Piston, Saber', 'on the programme → taken off']])
  })
  it('what else differs of his part is said: its kind, its cancel, its last day', () => {
    expect(said(() => { own('sick', 'ammo', { type: 'ATT B', allday: true }) })).toEqual([['Cinder · ATT C', 'his own now — all day', 'ATT C → ATT B']])
    expect(said(() => { own('leave', 'romeo', { cx: true, cxr: 'WX', endDate: 'Jul 17' }) })).toEqual([['Rebel · LL', 'his own now — 08:00–12:00', '“till 16 Jul” → “till 17 Jul”', 'not cancelled → CX (WX)']])
  })
  it('his part under Unavailable taps to his own row; once rejected he is taken out, and there is nothing to tap', () => {
    after(() => own('un', 'wolf'))
    expect(taps()).toEqual({ 'Static · Unav meet': 'iu:own-wolf' })
    after(() => own('un', 'wolf', { acc: 'r' }))
    expect([lines(), taps()]).toEqual([[['Static · Unav meet', 'taken out']], { 'Static · Unav meet': undefined }])
  })
})

describe('an input\'s own line says first where it stood and where it stands (D114)', () => {
  const trip = () => { inputs.push(input('trip', ['stiff', 'taipan', 'pump'], { title: 'Course work', s: 900, e: 960, date: 'Jul 14', endDate: 'Jul 16' })) }
  it.each<[string, () => void, string[][], (() => void)?]>([
    ['filed, its row landing', () => { inputs.push(input('nw', ['yeti'], { title: 'Interview' })) }, [['Bolt · Interview', 'not on the programme → on the programme']]],
    ['filed under Unavailable', () => { inputs.push(input('nw', ['yeti'], { title: 'Interview', acc: 'u' })) }, [['Bolt · Interview', 'not on the programme → under Unavailable']]],
    ['a leave filed', () => { inputs.push(input('nw', ['yeti'], { type: 'LL', ...LEAVE })) }, [['Bolt · LL', 'filed']]],
    ['a leave deleted', () => gone('leave'), [['LL · 3 people', 'Blade, Rebel, Torch', 'deleted']]],
    ['a meeting deleted', () => gone('one'), [['Ranger · Dentist', 'on the programme → deleted']]],
    ['a meeting moved off the day', () => { rec('one').date = 'Jul 16' }, [['Ranger · Dentist', 'on the programme → moved off this day']]],
    ['taken off, re-timed, retitled and reworded', () => { Object.assign(rec('many'), { acc: 'r', title: 'Review', s: 730, remarks: 'Room 4' }) },
      [['Review · 3 people', 'Hex, Nomad, Vandal', 'on the programme → taken off', 'Start · 12:00 → 12:10', 'Safety brief → Review', 'Remarks · (no remarks) → “Room 4”']]],
    ['put back, retitled while it was off: the published day never showed the old title', () => { Object.assign(rec('one'), { acc: 'g', title: 'Review' }) }, [['Ranger · Review', 'taken off → on the programme']], () => { rec('one').acc = 'r' }],
    ['put under Unavailable, cancelled', () => { Object.assign(rec('one'), { acc: 'u', cx: true, cxr: 'WX' }) }, [['Ranger · Dentist', 'on the programme → under Unavailable', 'not cancelled → CX (WX)']]],
    ['its row landing here, re-timed', () => { Object.assign(rec('trip'), { date: 'Jul 15', s: 910 }) }, [['Course work · 3 people', 'Cobra, Piston, Saber', 'on the programme', 'Start · 15:00 → 15:10']], trip],
    ['its row gone, its record as it was', () => { wed().ground = wed().ground.filter((g: any) => g.src !== 'many') }, [['Safety brief', 'on the programme → removed']]],
    ['its row gone, and re-timed', () => { rec('many').s = 730; wed().ground = wed().ground.filter((g: any) => g.src !== 'many') }, [['Safety brief · 3 people', 'Hex, Nomad, Vandal', 'on the programme → removed', 'Start · 12:00 → 12:10']]],
    ['its row leaving for the Tuesday, re-timed', () => { Object.assign(rec('trip'), { date: 'Jul 14', s: 910 }); wed().ground = wed().ground.filter((g: any) => g.src !== 'trip') }, [['Course work · 3 people', 'Cobra, Piston, Saber', 'on the programme → on Tuesday\'s programme', 'Start · 15:00 → 15:10']], () => { trip(); rec('trip').date = 'Jul 15' }],
  ])('%s', (_name, act, want, before) => { expect(said(act, before)).toEqual(want) })
  it('and people: put in, taken out, replaced, carried from an input that is deleted: each end by its own name', () => {
    expect(said(() => put('many', 'yeti'))).toEqual([['Bolt · Safety brief', 'added']])
    expect(said(() => take('many', 'pike'))).toEqual([['Nomad · Safety brief', 'taken out']])
    expect(said(() => { gone('many'); put('one', 'pike') })).toContainEqual(['Nomad', 'Safety brief → Dentist'])
    /* out of a desk row that is gone: named as it was */
    expect(said(() => { wed().dutywaves[0].rows.shift(); put('un', 'yeti') }, () => { wed().dutywaves[0].rows[0].id = 'yeti'; flight().aircraft[1].w = '' })).toContainEqual(['Bolt', 'SOF (removed) → Unav meet'])
  })
})

describe('"changed" alone is never a line while anything can be named', () => {
  it('a SANS availability: what it offers, old and new', () => {
    const was = PEOPLE.yeti!.san
    PEOPLE.yeti!.san = true
    try {
      const sans = () => { inputs.push(input('s', ['yeti'], { type: 'SANS Availability', ...LEAVE, sans: { f: true } })) }
      expect(said(() => { rec('s').sans = { f: true, a: true } }, sans)).toEqual([['Bolt · SANS Availability', 'F / O / A · F → F/A']])
      expect(said(() => { rec('s').sans = {} }, sans)).toEqual([['Bolt · SANS Availability', 'F / O / A · F → —']])
    } finally { PEOPLE.yeti!.san = was }
  })
  it('two long remarks that differ past what is shown: the part that differs', () => {
    const long = 'Bring the logbook, the green card and two copies of the form, room '
    expect(said(() => { rec('one').remarks = long + 5 }, () => { rec('one').remarks = long + 4 })).toEqual([['Ranger · Dentist', 'Remarks · “…orm, room 4” → “…orm, room 5”']])
  })
  it('half a day whose hours moved under it', () => {
    expect(said(() => { rec('leave').s = 300 }, () => { Object.assign(rec('leave'), { allday: false, half: 'am' }) })).toEqual([['LL · 3 people', 'Blade, Rebel, Torch', 'Start · 10:00 → 05:00']])
  })
  it('a remark that says "till 10 pax" is words, not a date (D948)', () => {
    expect(said(() => { rec('one').remarks = 'Hold till 12 pax' }, () => { rec('one').remarks = 'Hold till 10 pax' })).toEqual([['Ranger · Dentist', 'Remarks · “Hold till 10 pax” → “Hold till 12 pax”']])
  })
  it('a cancel, its reason and the red box, beside a new time: each on its own line', () => {
    expect(said(() => { Object.assign(rec('one'), { cx: true, cxr: 'WX', flag: true, info: true, s: 610 }) })).toEqual([
      ['Ranger · Dentist', 'Start · 10:00 → 10:10'], ['Ranger · Dentist', 'not cancelled → CX (WX)', 'not flagged → flagged', 'not info only → info only']])
  })
})

describe('what the day earns (D45), on whatever line it folded into, or on its own', () => {
  const EARNS = 'what the day earns changes with it'
  it.each<[string, () => void]>([
    ['put in', () => put('one', 'drill')], ['taken out', () => take('many', 'pike')], ['replaced', () => setPeople(rec('one'), ['drill'])],
    ['carried from a jet', () => { flight().aircraft[0].p = ''; put('one', 'glass') }], ['moved from one input to another', () => { take('many', 'pike'); put('one', 'pike') }],
    ['re-timed', () => { rec('one').s = 400 }], ['deleted', () => gone('one')],
  ])('%s: the one line says it', (_name, act) => {
    const items = after(act, undefined, true)
    expect(items.map(x => [!!x.oilFold, x.axis === 'oil'])).toEqual([[true, false]])
    expect(lines().map(l => l.at(-1))).toEqual([EARNS])
  })
  it('an input for ALL AVAIL taken off, only its filing moved: the crowd that went with it is its own', () => {
    const items = after(() => { rec('all').acc = 'r' }, () => { inputs.push(input('all', ['allavail'], { title: 'Brief', s: 480, e: 1020 })) }, true)
    expect(items.map(x => [!!x.oilFold, x.val])).toEqual([[true, undefined]])
    expect(lines()).toEqual([['ALL AVAIL · Brief', 'on the programme → taken off', EARNS]])
  })
  it('not an input\'s doing: a line of its own, and no other line says it', () => {
    /* one of the two who stood behind ALL AVAIL is no longer free */
    const crowd = () => { wed().ground[0].who = 'allavail' }
    expect(after(() => { HOOKS.oilSentinel = () => ['yeti']; rec('one').remarks = 'Room 4' }, crowd, true).map(x => x.axis).sort()).toEqual(['input', 'oil'])
    expect(JSON.stringify(lines())).not.toContain(EARNS)
    expect(lines().map(l => l[0])).toContain('Planning · who it stands for')
    /* a part of his own: his earning goes from one row to another, as today */
    expect(after(() => { own('many', 'split') }, undefined, true).map(x => [x.axis, !!x.own, !!x.oilFold])).toEqual([['input', true, false], ['oil', false, false]])
    expect(lines()).toEqual([['Vandal · Safety brief', 'his own now — 08:00–12:00'], ['What this day earns', 'changed']])
  })
})

describe('where a tap goes', () => {
  it('a line about a person goes to him: on the input\'s row, under Unavailable, on a seat', () => {
    const row = () => wed().ground.findIndex((g: any) => g.src === 'many')
    after(() => put('many', 'yeti')); expect(taps()).toEqual({ 'Bolt · Safety brief': `g:${WED}.${row()}.x2` })
    after(() => setPeople(rec('many'), ['pike', 'yeti', 'rocky'])); expect(taps()).toEqual({ 'Safety brief': [`g:${WED}.${row()}.x0`, `g:${WED}.${row()}.x1`][wed().ground[row()].more.indexOf('yeti')] })
    after(() => setPeople(rec('one'), ['yeti'])); expect((dayPendingItems(WED)[0] as any).jump, 'the one in the name box: his cell and no more').toEqual([`g:${WED}.${wed().ground.findIndex((g: any) => g.src === 'one')}`])
    /* one who has left: the row's name box */
    after(() => take('many', 'pike')); expect((dayPendingItems(WED)[0] as any).jump).toEqual([`g:${WED}.${row()}`, `gr:${WED}.${row()}.prog`])
    after(() => put('un', 'yeti')); expect(taps()).toEqual({ 'Bolt · Unav meet': 'iu:un~yeti' })
    after(() => take('un', 'wolf')); expect(taps(), 'gone from the list: the first man still there is not him').toEqual({ 'Static · Unav meet': undefined })
    after(() => { take('un', 'wolf'); flight().aircraft[0].w = 'wolf' }); expect(taps()).toEqual({ Static: `${WED}.0.0.0.w` })
  })
  it('a line about an input goes to its row: to the box that changed first, its times to the times, its words to the words', () => {
    after(() => { Object.assign(rec('one'), { s: 610, e: 670, remarks: 'Room 4' }) })
    const i = wed().ground.findIndex((g: any) => g.src === 'one')
    expect((dayPendingItems(WED) as any[]).map(x => [x.unit.aspect, x.jump])).toEqual([['when', [`gr:${WED}.${i}.str`, `gr:${WED}.${i}.end`, `gr:${WED}.${i}.prog`]], ['what', [`gr:${WED}.${i}.rmks`, `gr:${WED}.${i}.prog`]]])
    after(() => { rec('un').s = 850 }); expect(taps()).toEqual({ 'Unav meet · 3 people': 'iu:un' })
    /* a dead row a load left of it is the scheduler's own, not where the input stands */
    after(() => { rec('un').s = 850 }, () => { wed().ground.push({ rid: 'dead', src: 'un', kept: true, prog: 'UNAV MEET', str: '14:00', end: '15:00', rmks: '', who: 'drill', more: ['wolf', 'glass'] }) })
    expect(wed().ground.some((g: any) => g.kept && g.src === 'un')).toBe(true)
    expect(taps()).toEqual({ 'Unav meet · 3 people': 'iu:un' })
  })
})

describe('the names of places', () => {
  /* every address the unit function knows, from the function itself: each case of its list, and each address a full day has */
  const full = () => {
    clearWorld(); const d = plainDay()
    d.sims.amt[0].more = ['pike']; d.dutywaves[0].rows[0].more = ['split']; d.sims.oft = [{ rid: 's2', label: 'OFT 1', str: '08:00', end: '09:00', rmks: '', p: '', w: '', more: [], pax: ['rocky'] }]
    d.ground[0].more = ['wolf']; d.allhands[0].sub = 'Hall'
    return d
  }
  it('each box has the app\'s own name: none reads "Schedule"', () => {
    const d = full(), addrs = [...canonicalContent(d, WED).keys()].map(String).concat([`ar:${WED}.0.0`, `at:${WED}.0.0`])
    const prefix = (a: string) => a.includes(':') ? a.slice(0, a.indexOf(':')) : ''
    const listed = [...readFileSync('src/engine/units.ts', 'utf8').match(/export function aspectOf[\s\S]*?\n}/)![0].matchAll(/case '(\w*)'/g)].map(m => m[1]!)
    expect(listed.length).toBeGreaterThan(25)
    /* an order of rows has the older words: "Order changed · waves" */
    expect([...new Set(addrs.map(prefix))].sort()).toEqual(listed.filter(p => p !== 'mov').sort())
    for (const addr of addrs) {
      const { item, aspect, unknown } = aspectOf(addr)
      expect(unknown, addr).toBeUndefined()
      const people = aspect === 'who'
      const box = { addr, from: people ? 'pike' : '["was"]', to: people ? 'yeti' : '["now"]' }
      const w = pendItemWords(WED, { kind: people ? 'people' : 'change', addr, jump: [], keys: [], axis: 'content', entry: { addr, kind: 'change' }, unit: { item, aspect, ...(people && { kind: 'replace' }), boxes: [box], jump: [], keys: [] } } as any)
      expect(JSON.stringify([w.where, w.lines]), addr).not.toMatch(/Schedule|undefined/)
      expect(w.where, addr).toBeTruthy()
    }
  })
  it('each kind of box by its label', () => {
    const f = () => flight(), jet = () => f().aircraft[0]
    expect(said(() => {
      Object.assign(f(), { cs: 'VP', msn: 'ACT', area: 'D1', atime: '09:20-09:50', to: '09:10', ld: '10:10', br: '07:50', rl: '06:00' }); Object.assign(jet(), { area: 'D2', atime: '09:25-09:55', rmks: 'Lead', opts: { AIM9: 2 } })
    }).map(([where, ...words]) => [where, ...words.sort()])).toEqual([
      ['VP ACT · Times', '#1 area time · 09:25-09:55', 'Area time · 09:20-09:50', 'Brief · 07:40 → 07:50', 'Landing · 10:00 → 10:10', 'Rally · 06:00', 'Take-off · 09:00 → 09:10'],
      ['VP ACT', '#1 area · D2', '#1 remarks · (no remarks) → Lead', '#1 stores · AIM9 2', 'Area · D1', 'Mission · BFM → ACT', 'VL → VP']])
    /* one jet alone keeps its number for its own area, apart from the flight's */
    expect(said(() => { flight(1).area = 'D1'; flight(1).aircraft[0].area = 'D2' })).toEqual([['RU BFM', 'Area · D1', '#1 area · D2']])
    expect(said(() => { Object.assign(wed().allhands[0], { sub: 'Hall B', rmks: 'Bring card', str: '07:10', end: '07:40' }) })).toEqual([
      ['MASS BRIEF · Times', 'Start · 07:00 → 07:10', 'End · 07:30 → 07:40'], ['MASS BRIEF', 'Detail · Hall B', 'Remarks · Bring card']])
    expect(said(() => { Object.assign(wed().sims.amt[0], { str: '08:10', rmks: 'Dark' }); wed().dutywaves[0].rows[0].rmks = 'Late' })).toEqual([['AMT AMT 1', 'Remarks · Dark'], ['AMT AMT 1', 'Start · 08:00 → 08:10'], ['SOF', 'Remarks · Late']])
  })
  it('the older words, kept for the few lines that have nothing more to say', () => {
    expect(said(() => { wed().waves.reverse() })).toEqual([['Order changed', 'waves']])
    expect(said(() => { wed().allhands[0].who.reverse() })).toEqual([['MASS BRIEF', 'order changed']])
    expect(said(() => { wed().allhands.shift(); wed().dutywaves[0].rows.push({ rid: 'n', role: 'DESK', str: '', end: '', rmks: '', id: '', more: [] }) })).toEqual([['Duty · DESK · role', 'added'], ['Programme · MASS BRIEF · item', 'removed']])
    /* a note's own words, added or removed: the removed one by the words it had */
    expect(said(() => { wed().notes.shift() })).toEqual([['Day note removed', 'Bring water']])
  })
  it('a line taken out of a wave that now stands first is named by the wave it was in', () => {
    const removed = said(() => { wed().waves.shift(); wed().waves[0].intimes.pop() }, () => { wed().waves[1].intimes = ['VL 13:00', 'RU 14:00'] }).find(l => l.includes('RU 14:00'))
    expect(removed![0]).toMatch(/PM.* removed$/)
  })
  it('a change nobody\'s edit is recorded for says "earlier", and no name for an input\'s', () => {
    after(() => { flight().to = '09:10'; rec('one').s = 610 })
    expect(Object.fromEntries(drawn().map(l => [l.querySelector('.pl-where')!.textContent, l.querySelector('.pl-who')!.textContent]))).toEqual({ 'VL BFM': 'earlier', 'Ranger · Dentist': '' })
  })
})

describe('typed text is escaped wherever a line writes it', () => {
  const BAD = '<img src=x onerror=alert(1)>', OUT = '&lt;img src=x onerror=alert(1)&gt;'
  it('in each of the four parts of a line', () => {
    expect(lineHTML({ said: BAD })).toBe(`<span class="pl-chg">${OUT}</span>`)
    expect(lineHTML({ label: BAD, from: BAD, to: BAD })).toBe(`<span class="pl-chg">${OUT} · <s>${OUT}</s> → <b>${OUT}</b></span>`)
  })
  it.each<[string, () => void, (() => void)?]>([
    ['a title and a remark, new', () => { Object.assign(rec('one'), { title: BAD, remarks: BAD }) }],
    ['a title and a remark, old', () => { Object.assign(rec('one'), { title: 'x', remarks: 'y' }) }, () => { Object.assign(rec('one'), { title: BAD, remarks: BAD }) }],
    ['a cancel\'s reason', () => { Object.assign(rec('one'), { cx: true, cxr: BAD }) }],
    ['his own part\'s remark', () => { own('leave', 'romeo', { remarks: BAD }) }],
    ['a move between two inputs', () => { rec('many').title = BAD; take('many', 'pike'); put('one', 'pike') }],
    ['a replacement on one', () => { setPeople(rec('one'), ['drill']) }, () => { rec('one').title = BAD }],
    ['an in-time line added', () => { wed().waves[0].intimes.push(BAD) }],
    ['a traffic line changed', () => { wed().waves[0].traffic[0] = 'TANKER ' + BAD }],
    ['the lines in another order', () => { wed().waves[0].traffic.reverse() }, () => { wed().waves[0].traffic[0] = BAD }],
    ['a note', () => { wed().notes[0].t = BAD }],
    ['a note removed', () => { wed().notes.shift() }, () => { wed().notes[0].t = BAD }],
    ['a flight\'s callsign, mission, area and a jet\'s remark', () => { Object.assign(flight(), { cs: BAD, msn: BAD, area: BAD }); flight().aircraft[0].rmks = BAD }],
    ['a row\'s name, and a man on it', () => { wed().ground[0].prog = BAD; wed().ground[0].who = 'yeti' }],
  ])('%s', (_name, act, before) => {
    after(act, before)
    const html = pendListHTML(WED), d = document.createElement('div'); d.innerHTML = html
    expect(html).toContain('&lt;img')
    expect(html).not.toContain('<img')
    expect(d.querySelector('img')).toBeNull()
  })
  it('a callsign', () => {
    const was = PEOPLE.yeti!.cs
    PEOPLE.yeti!.cs = BAD
    try { after(() => { put('un', 'yeti'); rec('un').s = 850; flight().aircraft[0].p = 'yeti' }); expect(pendListHTML(WED)).not.toContain('<img'); expect(pendListHTML(WED).split('&lt;img').length).toBeGreaterThan(3) } finally { PEOPLE.yeti!.cs = was }
  })
})
