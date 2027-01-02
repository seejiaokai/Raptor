// @vitest-environment jsdom
/* "TO GO OUT", ONE LINE A UNIT: EVERY KIND OF LINE, ITS WORDS, ITS PLACE'S NAME AND ITS TAP ([DRAFT-COUNT-HANDOVER] step 2, the
   first fix round, 24 Dec 26; the switch on, engine/unitswitch.ts). What the blind reads found wrong is in
   unitswitch-lines.test.tsx; this holds the rest of each class, and the faults their planted breaks showed no test saw. */
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { canonicalContent } from '../engine/canonical'
import { DAYS } from '../engine/data'
import { ELOG } from '../engine/editlog'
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
    const his = ['Blade · LL', 'his own now, 08:00–12:00'], left = ['LL · 2 people', 'Rebel, Torch']
    expect(said(() => { own('leave', 'slash'); gone('leave') })).toEqual([his, [...left, 'deleted']])
    expect(said(() => { own('leave', 'slash'); rec('leave').date = 'Jul 16' })).toEqual([his, [...left, 'no longer on this day']])
    expect(said(() => { own('leave', 'romeo'); gone('leave') })).toEqual([['LL · 2 people', 'Blade, Torch', 'deleted'], ['Rebel · LL', 'his own now, 08:00–12:00']])
    /* two of them: the one left is named alone */
    expect(said(() => { own('leave', 'slash'); own('leave', 'romeo'); gone('leave') })).toEqual([his, ['Rebel · LL', 'his own now, 08:00–12:00'], ['Torch · LL', 'deleted']])
    expect([...pendingInputIds(WED)].sort(), 'their rows keep the waiting mark (D1784)').toEqual(['leave', 'own-romeo', 'own-slash'])
  })
  it('a meeting on the programme deleted, he now on a jet: the seat, his part and the meeting', () => {
    expect(said(() => { own('many', 'split'); gone('many'); flight().aircraft[0].w = 'split' })).toEqual([
      ['Safety brief · 2 people', 'Hex, Nomad', 'on the programme → deleted'], ['VL BFM · #1 RCP', 'Vandal added'], ['Vandal · Safety brief', 'his own now, 08:00–12:00']])
  })
  it('put into another input, one there already or one filed for him: 2, neither end of his part taken by it (D109)', () => {
    const his = ['Rebel · LL', 'his own now, 08:00–12:00']
    expect(said(() => { own('leave', 'romeo'); put('many', 'romeo') })).toEqual([his, ['Safety brief', 'Rebel added']])
    expect(said(() => { own('leave', 'romeo'); inputs.push(input('nw', ['romeo'], { title: 'Interview', at: 50 })) })).toEqual([['Rebel · Interview', 'not on the programme → on the programme'], his])
  })
  it('someone else put in where he was: 2, and he is not replaced', () => {
    expect(said(() => { own('un', 'wolf'); put('un', 'yeti') })).toEqual([['Static · Unav meet', 'his own now, 08:00–12:00'], ['Unav meet', 'Bolt added']])
  })
  it('an overseas duty on the Ground Programme, his remark alone: 1, the remark said, its tap his own row', () => {
    const items = after(() => { own('od', 'taipan', { s: 840, e: 900, remarks: 'By car' }) })
    expect(itemCounts(items)).toMatchObject({ total: 1, inp: 1, add: 0 })
    expect(lines()).toEqual([['Cobra · OD', 'his own now, 14:00–15:00', 'Remarks · (no remarks) → “By car”']])
    const row = wed().ground.findIndex((g: any) => g.src === 'own-taipan')
    expect(row).toBeGreaterThan(-1)
    expect(taps()).toEqual({ 'Cobra · OD': `g:${WED}.${row}` })
    expect(items[0].jump, 'his cell, then his row').toEqual([`g:${WED}.${row}`, `gr:${WED}.${row}.prog`])
  })
  it('the duty rejected as well: 2, "taken off" for the two still in it', () => {
    expect(said(() => { own('od', 'taipan'); rec('od').acc = 'r' })).toEqual([['Cobra · OD', 'his own now, 08:00–12:00'], ['OD · 2 people', 'Piston, Saber', 'on the programme → taken off']])
  })
  it('what else differs of his part is said: its kind, its cancel, its last day', () => {
    expect(said(() => { own('sick', 'ammo', { type: 'ATT B', allday: true }) })).toEqual([['Cinder · ATT C', 'his own now, all day', 'ATT C → ATT B']])
    expect(said(() => { own('leave', 'romeo', { cx: true, cxr: 'WX', endDate: 'Jul 17' }) })).toEqual([['Rebel · LL', 'his own now, 08:00–12:00', '“till 16 Jul” → “till 17 Jul”', 'not cancelled → CX (WX)']])
  })
  it('his part under Unavailable taps to his own row; once rejected he is taken out, and there is nothing to tap', () => {
    after(() => own('un', 'wolf'))
    expect(taps()).toEqual({ 'Static · Unav meet': 'iu:own-wolf' })
    after(() => own('un', 'wolf', { acc: 'r' }))
    expect([lines(), taps()]).toEqual([[['Unav meet', 'Static taken out']], { 'Unav meet': undefined }])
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
    ['a meeting moved off the day', () => { rec('one').date = 'Jul 16' }, [['Ranger · Dentist', 'on the programme → no longer on this day']]],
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
    expect(said(() => put('many', 'yeti'))).toEqual([['Safety brief', 'Bolt added']])
    expect(said(() => take('many', 'pike'))).toEqual([['Safety brief', 'Nomad taken out']])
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
  it('one person\'s titled input that stands off the programme says whose it is, re-timed or reworded: two alike are told apart (DR3 draws the title alone on the programme)', () => {
    const off = () => { inputs.push(input('u1', ['drill'], { title: 'Dentist', acc: 'u', at: 11 }), input('u2', ['glass'], { title: 'Dentist', acc: 'u', at: 12 })) }
    expect(said(() => { rec('u1').s = 610; rec('u2').s = 620 }, off)).toEqual([['Basher · Dentist', 'Start · 10:00 → 10:20'], ['Ledger · Dentist', 'Start · 10:00 → 10:10']])
    expect(said(() => { rec('u1').remarks = 'Room 4' }, off)).toEqual([['Ledger · Dentist', 'Remarks · (no remarks) → “Room 4”']])
    expect(said(() => { rec('one').s = 610 }, off), 'on the programme').toEqual([['Dentist', 'Start · 10:00 → 10:10']])
  })
  it('two people\'s own inputs of one title on the programme the same day: each line says whose (the Opus\'s read of 27 Dec 26, find 2)', () => {
    const twin = () => { inputs.push(input('two', ['drill'], { title: 'Dentist', at: 11 })) }
    expect(said(() => { rec('one').s = 610; rec('two').s = 620 }, twin)).toEqual([['Ledger · Dentist', 'Start · 10:00 → 10:20'], ['Ranger · Dentist', 'Start · 10:00 → 10:10']])
    expect(said(() => { rec('one').flag = true }, twin)).toEqual([['Ranger · Dentist', 'not flagged → flagged']])
    /* one of the same title on another day alone is no twin */
    expect(said(() => { rec('one').s = 610 }, () => { inputs.push(input('two', ['drill'], { title: 'Dentist', date: 'Jul 16', at: 11 })) })).toEqual([['Dentist', 'Start · 10:00 → 10:10']])
  })
  it('two long remarks that differ past what is shown: the part that differs', () => {
    const long = 'Bring the logbook, the green card and two copies of the form, room '
    expect(said(() => { rec('one').remarks = long + 5 }, () => { rec('one').remarks = long + 4 })).toEqual([['Dentist', 'Remarks · “…orm, room 4” → “…orm, room 5”']])
  })
  it('half a day whose hours moved under it', () => {
    expect(said(() => { rec('leave').s = 300 }, () => { Object.assign(rec('leave'), { allday: false, half: 'am' }) })).toEqual([['LL · 3 people', 'Blade, Rebel, Torch', 'Start · 10:00 → 05:00']])
  })
  it('filed again the same and flagged, beside a part of his own: the line says flagged (Astra\'s read of 26 Dec 26, find 3)', () => {
    for (const on of [true, false]) {
      const again = () => { own('many', 'split'); const r = { ...structuredClone(rec('many')), people: [{ p: 'pike' }, { p: 'split' }, { p: 'rocky' }], iid: 'again', at: 80, flag: on }; gone('many'); inputs.push(r) }
      const all = said(again, () => { rec('many').flag = !on })
      expect(all.map(l => l.at(-1)), String(on)).toContain(on ? 'not flagged → flagged' : 'flagged → not flagged')
      expect(JSON.stringify(all)).not.toContain('"changed"')
    }
  })
  it('a remark that says "till 10 pax" is words, not a date (D948)', () => {
    expect(said(() => { rec('one').remarks = 'Hold till 12 pax' }, () => { rec('one').remarks = 'Hold till 10 pax' })).toEqual([['Dentist', 'Remarks · “Hold till 10 pax” → “Hold till 12 pax”']])
  })
  it('a cancel, its reason and the red box, beside a new time: each on its own line', () => {
    expect(said(() => { Object.assign(rec('one'), { cx: true, cxr: 'WX', flag: true, info: true, s: 610 }) })).toEqual([
      ['Dentist', 'Start · 10:00 → 10:10'], ['Dentist', 'not cancelled → CX (WX)', 'not flagged → flagged', 'Info only · no → yes']])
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
  })
  /* Ranger stands behind ALL AVAIL at Stores, 11:00 to 12:00, and then does not. Astra's read of 26 Dec 26, find 2: whoever was
     named on any changed input took the crowd's change with him, whatever of that input had changed, and the day read one short */
  it.each<[string, number, () => void]>([
    ['a remark on his meeting', 2, () => { rec('one').remarks = 'Room 4' }],
    ['another man put into his meeting', 2, () => put('one', 'drill')],
    ['his meeting moved to hours that never meet it', 2, () => Object.assign(rec('one'), { s: 840, e: 900 })],
    ['his meeting moved into it', 1, () => Object.assign(rec('one'), { s: 690, e: 750 })],
    ['a leave of his filed over it', 1, () => { inputs.push(input('new', ['bane'], { type: 'LL', ...LEAVE, at: 9 })) }],
    ['a leave of his filed for the afternoon', 2, () => { inputs.push(input('new', ['bane'], { type: 'LL', ...LEAVE, allday: false, s: 840, e: 900, at: 9 })) }],
    ['he put into a meeting at that hour', 1, () => { rec('many').s = 660; put('many', 'bane') }],
  ])('who left a crowd, beside %s: its own line where that did not move him, on that line where it did (D44, D99)', (_what, asked, act) => {
    let crowd = ['yeti', 'bane']
    const before = () => { HOOKS.oilDayISO = (di: number) => '2026-07-' + (13 + di); HOOKS.oilEarningDay = () => false; HOOKS.oilSentinel = () => crowd; wed().ground[1].who = 'allavail' }
    const items = after(() => { crowd = ['yeti']; act() }, before), alone = items.filter(x => x.axis === 'oil').length
    expect([alone, items.filter(x => x.oilFold).length]).toEqual(asked === 2 ? [1, 0] : [0, 1])
  })
  it('a part of his own: the hours it moves are said on his line, whatever became of the shared one; another input\'s are on that one\'s (D4540)', () => {
    const seen = (act: () => void) => after(act, undefined, true).map(x => [x.axis, x.own?.iid, !!x.oilFold]).sort()
    expect(seen(() => { own('many', 'split') })).toEqual([['input', 'own-split', true]])
    expect(lines()).toEqual([['Vandal · Safety brief', 'his own now, 08:00–12:00', EARNS]])
    expect(seen(() => { own('od', 'taipan'); gone('od') }).filter(x => x[2])).toHaveLength(1)
    /* the shared one retitled too: it is his hours that move it */
    after(() => { own('un', 'wolf'); rec('un').title = 'Talk' }, undefined, true)
    expect(lines().filter(l => l.includes(EARNS))).toEqual([['Static · Unav meet', 'his own now, 08:00–12:00', EARNS]])
    /* a leave earns nothing: the meeting's line has the words, though the part's line comes with it */
    expect(seen(() => { own('leave', 'slash'); rec('one').s = 400 })).toEqual([['input', undefined, true], ['input', 'own-slash', false]])
  })
  it('a duty with a part cut from it, deleted and filed again the same for the others: what it earns is on his line too', () => {
    const again = () => { own('od', 'taipan'); const r = structuredClone(rec('od')); gone('od'); inputs.unshift({ ...r, iid: 'again', at: 80 }) }
    expect(after(again, undefined, true).map(x => [x.own?.iid, !!x.oilFold])).toEqual([['own-taipan', true]])
    /* (as the app keeps one on the Ground Programme: by its mark, with no filing state) */
    expect(after(again, () => { rec('od').acc = '' }, true).map(x => [x.own?.iid, !!x.oilFold])).toEqual([['own-taipan', true]])
  })
})

/* each of these was a fault no test saw (read 2, 24 Dec 26), planted and seen here */
describe('which record is a part of his own (D4540)', () => {
  const his = (at: string) => ['Rebel · LL', 'his own now, ' + at]
  const copy = (iid: string, people: string[], over: any = {}) => { const r = { ...structuredClone(rec(iid)), iid: 'copy-' + people.join('-'), ...over }; setPeople(r, people); return r }
  it('a leave of one person that goes on under another id is that leave: stretched, 1; as it was, 0', () => {
    const alone = () => { setPeople(rec('leave'), ['slash']) }
    expect(said(() => { const r = copy('leave', ['slash'], { endDate: 'Jul 17' }); gone('leave'); inputs.push(r) }, alone)).toEqual([['Blade · LL', '“till 16 Jul” → “till 17 Jul”']])
    expect(said(() => { const r = copy('leave', ['slash']); gone('leave'); inputs.push(r) }, alone)).toEqual([])
  })
  it('the shared leave gone and everyone with a copy of it: the copy that says the same is the leave, else its first person\'s', () => {
    const all = (romeo: any, slash: any) => () => { const rs = [copy('leave', ['romeo'], romeo), copy('leave', ['slash'], slash)]; gone('leave'); inputs.push(...rs) }
    const two = () => { setPeople(rec('leave'), ['slash', 'romeo']) }, hours = { allday: false, s: 480, e: 720 }, late = { allday: false, s: 780, e: 840 }
    expect(said(all({}, hours), two)).toEqual([['Blade · LL', 'his own now, 08:00–12:00']])
    expect(said(all(hours, {}), two)).toEqual([his('08:00–12:00')])
    expect(said(all(hours, late), two)).toEqual([['Blade · LL', 'all day → 13:00–14:00'], his('08:00–12:00')])
  })
  it('who filed it does not matter where the moment is known (D759); where it is not, only the same filer\'s, of the same kind, beside the shared one', () => {
    expect(said(() => { own('leave', 'romeo', { by: 'pump' }) })).toEqual([his('08:00–12:00')])
    const none = () => { rec('leave').at = undefined }, other = [['Rebel', 'LL · all day → LL · 08:00–12:00'], ['Rebel · LL', 'filed']].sort()
    expect(said(() => { own('leave', 'romeo') }, none)).toEqual([his('08:00–12:00')])
    expect(said(() => { own('leave', 'romeo', { by: 'pump' }) }, none)).toEqual(other)
    expect(said(() => { own('leave', 'romeo', { type: 'OL' }) }, none)).toHaveLength(2)
  })
  it('a leave filed for him afresh after he was taken out is not one: 2, and neither is a copy handed to someone else', () => {
    expect(said(() => { take('leave', 'romeo'); inputs.push(copy('leave', ['romeo'], { at: 70 })) })).toEqual([['Rebel · LL', 'filed'], ['Rebel', 'LL → another LL']])
    expect(said(() => { setPeople(own('leave', 'romeo'), ['yeti']) })).toEqual([['Bolt · LL', 'filed'], ['LL', 'Rebel taken out']])
  })
  it('put back into the shared one, his copy is a leave filed: 1', () => {
    expect(said(() => { own('leave', 'romeo'); put('leave', 'romeo') })).toEqual([['Rebel · LL', 'filed']])
  })
  it('two inputs placed at one moment: it is a part of the one of its kind', () => {
    const twin = () => { inputs.unshift(input('a', ['romeo', 'chaps'], { type: 'OL', ...LEAVE, endDate: 'Jul 16', at: 4 })) }
    expect(said(() => { own('leave', 'romeo'); take('a', 'romeo') }, twin)).toEqual([['OL', 'Rebel taken out'], ['Rebel · LL', 'his own now, 08:00–12:00']])
  })
  it('and of two of one kind, of the one with the lower id, wherever they stand in the list', () => {
    const twin = () => { inputs.push(input('a', ['romeo', 'chaps'], { type: 'LL', ...LEAVE, endDate: 'Jul 16', at: 4, remarks: 'Home' })) }
    expect(said(() => { own('leave', 'romeo'); take('a', 'romeo') }, twin)).toEqual([['LL', 'Rebel taken out'], ['Rebel · LL', 'his own now, 08:00–12:00', 'Remarks · “Home till 16 Jul” → “till 16 Jul”']])
  })
  it('two leaves that say the same but for him, both deleted and one filed again: 2, his part and the one that is gone', () => {
    const twin = () => { inputs.unshift(input('a', ['slash', 'ignite'], { type: 'LL', ...LEAVE, endDate: 'Jul 16', at: 8 })) }
    expect(said(() => { own('leave', 'romeo'); const r = { ...structuredClone(rec('a')), iid: 'again', at: 80 }; gone('leave'); gone('a'); inputs.push(r) }, twin)).toEqual([['LL · 2 people', 'Blade, Torch', 'deleted'], his('08:00–12:00')])
  })
  it('nor one of another kind cut from it: it is an input filed', () => {
    expect(said(() => { own('un', 'wolf', { type: 'Training', title: 'Talk', acc: 'g' }); rec('un').acc = 'u' }, () => { rec('un').acc = 'r' })).toContainEqual(['Static · Talk', 'not on the programme → on the programme'])
  })
  it('an input off the programme as the day went out had no part to give: his is said by its own name, with no old words', () => {
    expect(said(() => { const r = own('un', 'wolf', { title: 'Talk', acc: 'g' }); Object.assign(rec('un'), { acc: 'u' }); expect(r.iid).toBe('own-wolf') }, () => { rec('un').acc = 'r' })).toContainEqual(['Static · Talk', 'his own now, 08:00–12:00'])
  })
  it('another leave of his own deleted, or someone put into the shared one, is beside it: 2', () => {
    expect(said(() => { own('leave', 'romeo'); gone('mine') }, () => { inputs.push(input('mine', ['romeo'], { type: 'LL', allday: false, s: 1000, e: 1030, acc: '', title: '', at: 8 })) })).toEqual([['Rebel · LL', 'deleted'], his('08:00–12:00')])
    expect(said(() => { own('leave', 'romeo'); put('leave', 'yeti') })).toEqual([['LL', 'Bolt added'], his('08:00–12:00')])
  })
  it('a meeting on the programme, a part cut from it, deleted and filed again the same for the others: his line alone, and it taps to him', () => {
    const items = after(() => { own('many', 'split'); const r = { ...structuredClone(rec('many')), iid: 'again', at: 80 }; gone('many'); inputs.push(r) })
    expect(lines()).toEqual([['Vandal · Safety brief', 'his own now, 08:00–12:00']])
    expect(items[0].jump[0]).toBe(`g:${WED}.${wed().ground.findIndex((g: any) => g.src === 'own-split')}`)
    expect([...pendingInputIds(WED)]).toContain('own-split')
  })
  it('and the red box put on its new row is said, and taps to that row; one of the others then put on a jet is put there, not moved', () => {
    const again = () => { own('many', 'split'); const r = { ...structuredClone(rec('many')), iid: 'again', at: 80 }; gone('many'); inputs.push(r) }
    after(() => { again(); rec('again').flag = true })
    const i = wed().ground.findIndex((g: any) => g.src === 'again')
    expect(lines()).toEqual([['Safety brief · 2 people', 'Hex, Nomad', 'not flagged → flagged'], ['Vandal · Safety brief', 'his own now, 08:00–12:00']])
    expect(taps()['Safety brief · 2 people']).toMatch(new RegExp(`^gr:${WED}\\.${i}\\.`))
    expect(said(() => { again(); flight().aircraft[0].w = 'pike' })).toEqual([['VL BFM · #1 RCP', 'Nomad added'], ['Vandal · Safety brief', 'his own now, 08:00–12:00']])
  })
})
describe('what tells one line from another', () => {
  it('a move between two inputs of one name says the hours, else the days, that tell them apart', () => {
    const second = (over: any) => () => { inputs.push(input('second', ['yeti'], { type: 'LL', ...LEAVE, endDate: 'Jul 16', at: 9, ...over })) }
    const move = () => { take('leave', 'romeo'); put('second', 'romeo') }
    expect(said(move, second({ allday: false, s: 780, e: 900 }))).toEqual([['Rebel', 'LL · all day → LL · 13:00–15:00']])
    expect(said(move, second({ endDate: 'Jul 17' }))).toEqual([['Rebel', 'LL · Wed 15 Jul–Thu 16 Jul → LL · Wed 15 Jul–Fri 17 Jul']])
    expect(said(move, second({})), 'nothing tells them apart').toEqual([['Rebel', 'LL → another LL']])
  })
  it('a move names the input he left as the day printed it, though it was retitled since', () => {
    expect(said(() => { take('many', 'pike'); put('one', 'pike'); rec('many').title = 'Review' })).toContainEqual(['Nomad', 'Safety brief → Dentist'])
  })
  it('where an Attach is to, and a last day beside a new remark, are said', () => {
    expect(said(() => { rec('at').to = '149' }, () => { inputs.push(input('at', ['yeti'], { type: 'Attach', title: '', to: '101', acc: 'u' })) })[0]!.slice(1).join()).toMatch(/101.* → .*149/)
    expect(said(() => { Object.assign(rec('leave'), { endDate: 'Jul 17', remarks: 'Las Vegas' }) })).toEqual([
      ['LL · 3 people', 'Blade, Rebel, Torch', 'Remarks · (no remarks) → “Las Vegas”'], ['LL · 3 people', 'Blade, Rebel, Torch', 'till 16 Jul → till 17 Jul']])
  })
  it('an input under Unavailable with no filing stored for the day, a person\'s from another squadron, is still filed there', () => {
    const now = input('nw', ['yeti'], { title: 'Talk', acc: 'u' })
    published()
    expect(pendItemWords(WED, { kind: 'input', addr: '', jump: [], keys: [], axis: 'input', entry: { addr: `inv:${WED}.nw`, kind: 'input' }, val: { addr: `inv:${WED}.nw`, kind: 'input' }, was: null, now, people: ['yeti'], pplApart: true,
      unit: { item: 'iu:nw', aspect: 'add', boxes: [], jump: [], keys: [] } } as any).to).toBe('filed under Unavailable')
  })
  it('who gave him his part, and when: his own record\'s line before the shared one\'s, else his row\'s', () => {
    const rows = ELOG.rows.splice(0)
    try {
      const line = (over: any) => ({ ...(rows[0] || {}), t: 1000, key: '', iid: undefined, iids: undefined, who: 'Saber', ...over })
      const who = () => drawn()[0]!.querySelector('.pl-who')!.textContent
      const items = after(() => { own('un', 'wolf', { acc: 'g' }) })
      const row = wed().ground.findIndex((g: any) => g.src === 'own-wolf')
      expect(items[0].keys.some((k: string) => k.startsWith('gr:') || k.startsWith('g:')), 'his row\'s own cells').toBe(true)
      expect(row).toBeGreaterThan(-1)
      ELOG.rows.push(line({ iid: 'own-wolf', t: Date.UTC(2026, 6, 13, 1, 11) }) as any)
      const first = who()
      expect(first).toMatch(/11/)
      ELOG.rows.push(line({ iid: 'un', t: Date.UTC(2026, 6, 13, 2, 22) }) as any)
      expect(who(), 'the shared one\'s later line is not his').toBe(first)
    } finally { ELOG.rows.splice(0, ELOG.rows.length, ...rows) }
  })
})

describe('where a tap goes', () => {
  it('a line about a person goes to him: on the input\'s row, under Unavailable, on a seat', () => {
    const row = () => wed().ground.findIndex((g: any) => g.src === 'many')
    after(() => put('many', 'yeti')); expect(taps()).toEqual({ 'Safety brief': `g:${WED}.${row()}.x2` })
    after(() => setPeople(rec('many'), ['pike', 'yeti', 'rocky'])); expect(taps()).toEqual({ 'Safety brief': [`g:${WED}.${row()}.x0`, `g:${WED}.${row()}.x1`][wed().ground[row()].more.indexOf('yeti')] })
    after(() => setPeople(rec('one'), ['yeti'])); expect((dayPendingItems(WED)[0] as any).jump, 'the one in the name box: his cell and no more').toEqual([`g:${WED}.${wed().ground.findIndex((g: any) => g.src === 'one')}`])
    /* one who has left: a place of the row nobody holds, so its people box, before the row's name box, where the first man still on it
       stands (27 Dec 26, as the count joined the two-squadron work: the find of chat 593's walk, D733) */
    after(() => take('many', 'pike')); expect((dayPendingItems(WED)[0] as any).jump).toEqual([`g:${WED}.${row()}.x${wed().ground[row()].more.length}`, `g:${WED}.${row()}`, `gr:${WED}.${row()}.prog`])
    after(() => put('un', 'yeti')); expect(taps()).toEqual({ 'Unav meet': 'iu:un~yeti' })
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
      Object.assign(f(), { cs: 'VP', msn: 'ACT', area: 'D1', atime: '09:20-09:50', to: '09:10', ld: '10:10', br: '07:50', rl: '06:00' }); Object.assign(jet(), { area: 'D2', atime: '09:25-09:55', rmks: 'Lead', opts: { tk2: true } })
    }).map(([where, ...words]) => [where, ...words.sort()])).toEqual([
      ['VP ACT · Times', '#1 area time · 09:25-09:55', 'Area time · 09:20-09:50', 'Brief · 07:40 → 07:50', 'Landing · 10:00 → 10:10', 'Rally · 06:00', 'Take-off · 09:00 → 09:10'],
      ['VP ACT', '#1 area · D2', '#1 remarks · (no remarks) → Lead', '#1 stores · 2 TKS', 'Area · D1', 'Mission · BFM → ACT', 'VL → VP']])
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
  it('a change nobody\'s edit is recorded for says "earlier", an input\'s too (D4780)', () => {
    after(() => { flight().to = '09:10'; rec('one').s = 610 })
    expect(Object.fromEntries(drawn().map(l => [l.querySelector('.pl-where')!.textContent, l.querySelector('.pl-who')!.textContent]))).toEqual({ 'VL BFM': 'earlier', Dentist: 'earlier' })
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
