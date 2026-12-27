// @vitest-environment jsdom
/* ONE PERSON OF A SHARED INPUT GIVEN HOURS OF HIS OWN, AND WHAT THEN BECAME OF THE INPUT (D4540, its reading 3;
   [DRAFT-COUNT-HANDOVER], 26 Dec 26; the switch of unitswitch.ts on). His part is one change. The input deleted and filed again
   is one more: its own times, words and people, never "deleted" and "filed" (D4165). Neither number nor words may turn on who
   of them has the part, who stands first in either filing, or how the inputs are listed: that is asked of every case here.
   The numbers are worked out by hand from the rulings. The made-up days: unitswitch.test.ts. */
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { HOOKS } from './hooks'
import { INPUTS } from './inputs'
import { ownInputOf } from './inputown'
import { dayDelta, dayPendingItems, dayShownPendCount, itemCounts, pendingInputIds } from './publish'
import { setUnitsV2ForTest } from './unitswitch'
import { clearWorld, input, land, plainDay, publishWed, resetPendWorld, setPeople, WED } from '../testing/pendworld'
import { pendListHTML } from '../ui/pendlist'

const ins = INPUTS as any[]
const rec = (iid: string) => ins.find(r => r.iid === iid)
const gone = (iid: string) => { ins.splice(ins.indexOf(rec(iid)), 1) }
const items = () => dayPendingItems(WED) as any[]
const lines = () => { const d = document.createElement('div'); d.innerHTML = pendListHTML(WED)
  return [...d.querySelectorAll('.pl-item')].map(l => [l.querySelector('.pl-where')!.textContent, l.querySelector('.pl-names')?.textContent, ...[...l.querySelectorAll('.pl-chg')].map(c => c.textContent)].filter(Boolean)).sort() }
const orders = <T,>(xs: T[]): T[][] => xs.length < 2 ? [xs] : xs.flatMap((x, i) => orders([...xs.slice(0, i), ...xs.slice(i + 1)]).map(r => [x, ...r]))

/* each kind of input several people can share, all to Thursday */
const KINDS = {
  leave: { type: 'LL', allday: true, acc: '', title: '' },
  'sick leave': { type: 'ATT C', allday: true, acc: '', title: '' },
  'a meeting on the programme': { type: 'Meeting', title: 'Brief', s: 600, e: 660 },
  'a meeting under Unavailable': { type: 'Meeting', title: 'Brief', acc: 'u', s: 600, e: 660 },
  'an overseas duty, by its mark': { type: 'OD', odGround: true, title: '', acc: '', s: 840, e: 900 },
} as Record<string, any>
/* Ranger has the part; Nomad and Vandal are the others; Hex and Bolt were never in it */
const HIM = 'bane', TWO = 'pike', THREE = 'split', HEX = 'rocky', BOLT = 'yeti'
const HOURS = { allday: false, s: 480, e: 720 }, SHORTER = { endDate: undefined }, LATE = { allday: false, s: 1000, e: 1060 }

let kind: any, filed = 0
const published = (people: string[], before = () => {}) => { clearWorld(); plainDay(); ins.push(input('all', people, { ...kind, endDate: 'Jul 16', at: 4 })); before(); land(); publishWed(); filed = 0 }
/* by hand: its own moment, whoever filed it */
const file = (people: string[], over: any = {}) => { filed++; ins.push(input('again' + filed, people, { ...kind, endDate: 'Jul 16', at: 90 + filed, by: 'pump', ...over })) }
const own = (p: string, over: any = {}, iid = 'all') => Object.assign(ownInputOf(rec(iid), p), { iid: 'own-' + p }, HOURS, over)
const read = () => { land(); setUnitsV2ForTest(true); return { n: items().length, said: lines() } }

beforeEach(() => { kind = KINDS.leave })
afterEach(() => { setUnitsV2ForTest(null); resetPendWorld() })

/* what is filed once it is deleted: `all` as the day went out with it, `others` those with no part */
type Ways = [what: string, asked: number, act: (all: string[], others: string[]) => void][]
const WAYS: Ways = [
  ['not filed again: his, deleted', 2, () => {}],
  ['the same, for all three: his alone', 1, all => file(all)],
  ['a day shorter, for all three', 2, all => file(all, SHORTER)],
  ['a day shorter, for all three, picked in another order', 2, all => file([...all].reverse(), SHORTER)],
  ['the same, for all three and one more: his, the one added', 2, all => file([...all, HEX])],
  ['the same, for all three, one more picked first', 2, all => file([HEX, ...all])],
  ['a day shorter, for all three and one more: his, the days, the one added', 3, all => file([...all, HEX], SHORTER)],
  ['the same, for the other two: his alone', 1, (_all, others) => file(others)],
  ['a day shorter, for the other two', 2, (_all, others) => file(others, SHORTER)],
  ['a day shorter, for the other two, one more picked first', 3, (_all, others) => file([HEX, ...others], SHORTER)],
  ['the same, but for one of the others: his, the one taken out', 2, all => file(all.filter(p => p !== THREE))],
  ['the same, for one of the others alone', 2, () => file([THREE])],
  ['a day shorter, and again for the next day', 2, all => { file(all, SHORTER); file(all, { date: 'Jul 16' }) }],
  ['twice, a day shorter and at other hours: his, the days, the second one', 3, all => { file(all, SHORTER); file(all, LATE) }],
  ['in two, one of the others apart: his, that one filed, one person to it', 3, () => { file([HIM, TWO], SHORTER); file([THREE]) }],
  ['only another of his own: his, deleted, filed', 3, () => file([HIM], LATE)],
  ['only one for him and someone new: he has his own by then, so it is another', 3, () => file([HIM, HEX], SHORTER)],
  ['only one for people never in it', 3, () => file([HEX, BOLT], SHORTER)],
  ['the same for the other two, and another for him and someone new', 2, (_all, others) => { file(others); file([HIM, HEX], SHORTER) }],
  ['one for one of the others with two new people, then the same for the other two: that one is the input, the first is filed', 2, (_all, others) => { file([TWO, HEX, BOLT]); file(others) }],
  ['as another kind, for all three: his, one deleted, one filed', 3, all => file(all, { type: 'Course', title: '', acc: 'u', allday: true })],
]
describe('one of three has hours of his own, the input is deleted and filed again: the same whoever he is, whoever stands first, however they are listed', () => {
  for (const [what, k] of Object.entries(KINDS)) it.each(WAYS)(`${what}: %s: %i`, (_name, asked, act) => {
    kind = k
    const seen = new Set<string>()
    for (const all of orders([HIM, TWO, THREE])) for (const turned of [false, true]) {
      published(all)
      own(HIM); gone('all'); act(all, all.filter(p => p !== HIM))
      if (turned) ins.reverse()
      const { n, said } = read()
      expect(n, `${all}${turned ? ', the list turned round' : ''}: ${JSON.stringify(said)}`).toBe(asked)
      expect([dayShownPendCount(WED), itemCounts(items()).total, dayDelta(WED).length > 0]).toEqual([asked, asked, true])
      expect(said.filter(l => /^his own now, 08:00–12:00$/.test(l[1]!)).map(l => l[0]!.split(' ')[0])).toEqual(['Ranger'])
      expect([...pendingInputIds(WED)], 'his row keeps the waiting mark (D1784)').toContain('own-' + HIM)
      seen.add(JSON.stringify(said))
    }
    expect([...seen], 'the same words').toHaveLength(1)
  })
  it('two of the three have parts: one more than with one', () => {
    for (const [what, k] of Object.entries(KINDS)) for (const [name, asked, act] of WAYS.slice(0, 9)) {
      kind = k
      for (const all of orders([HIM, TWO, THREE])) {
        published(all)
        own(HIM); own(TWO, LATE); gone('all'); act(all, [THREE])
        const { n, said } = read()
        expect(n, `${what}, ${name}, ${all}: ${JSON.stringify(said)}`).toBe(asked + 1)
        expect(said.filter(l => l[1]!.startsWith('his own now, '))).toHaveLength(2)
      }
    }
  })
})
describe('what the lines say', () => {
  const his = ['Ranger · LL', 'his own now, 08:00–12:00']
  const said = (act: () => void) => { published([HIM, TWO, THREE]); own(HIM); gone('all'); act(); return read().said }
  it('a leave filed again a day shorter for all three: his part, and the days of the others', () => {
    expect(said(() => file([HIM, TWO, THREE], SHORTER))).toEqual([['LL · 2 people', 'Nomad, Vandal', '“till 16 Jul” → “till 15 Jul”'], his])
  })
  it('filed again the same with someone more: he is added; with one of the others left out: he is taken out', () => {
    expect(said(() => file([HIM, TWO, THREE, HEX]))).toEqual([['LL', 'Hex added'], his])
    expect(said(() => file([HIM, TWO]))).toEqual([['LL', 'Vandal taken out'], his])
  })
  it('sick leave filed again as another kind of sick leave is one edit, as the day\'s comparison has it: 2', () => {
    kind = KINDS['sick leave']
    expect(said(() => file([HIM, TWO, THREE], { type: 'ATT B' }))).toEqual([['ATT B · 2 people', 'Nomad, Vandal', 'ATT C → ATT B'], ['Ranger · ATT C', 'his own now, 08:00–12:00']])
  })
  it('a meeting filed again at another time: its row is the one it had, never one removed and one added (D114)', () => {
    kind = KINDS['a meeting on the programme']
    expect(said(() => file([HIM, TWO, THREE], { s: 630, e: 690 }))).toEqual([['Brief · 2 people · Times', 'Nomad, Vandal', 'Start · 10:00 → 10:30', 'End · 11:00 → 11:30'], ['Ranger · Brief', 'his own now, 08:00–12:00']])
  })
  it('an overseas duty filed again: never "deleted", nor put on the programme from where it never stood', () => {
    kind = KINDS['an overseas duty, by its mark']
    expect(said(() => file([TWO, THREE], { s: 600, e: 660 }))).toEqual([['OD · 2 people · Times', 'Nomad, Vandal', 'Start · 14:00 → 10:00', 'End · 15:00 → 11:00'], ['Ranger · OD', 'his own now, 08:00–12:00']])
  })
  it('filed again somewhere else is one taken off the day and one put on it: 3', () => {
    kind = KINDS['a meeting on the programme']
    expect(said(() => file([HIM, TWO, THREE], { acc: 'u' }))).toHaveLength(3)
  })
  it('a duty put on the programme by its mark, filed again as one accepted there, stands where it stood: his alone', () => {
    kind = KINDS['an overseas duty, by its mark']
    expect(said(() => file([HIM, TWO, THREE], { acc: 'g' }))).toEqual([['Ranger · OD', 'his own now, 08:00–12:00']])
  })
  it('filed again from the day before: a leave prints the same, his alone; a meeting\'s row goes to that day, 2', () => {
    expect(said(() => file([HIM, TWO, THREE], { date: 'Jul 14' }))).toEqual([his])
    kind = KINDS['a meeting on the programme']
    expect(said(() => file([HIM, TWO, THREE], { date: 'Jul 14' }))).toEqual([['Brief · 2 people', 'Nomad, Vandal', "on the programme → on Tuesday's programme"], ['Ranger · Brief', 'his own now, 08:00–12:00']])
  })
  it('one of three others then files a leave of his own: that is his, not the leave filed again: his, deleted, filed: 3', () => {
    for (const all of orders([HIM, TWO, THREE, HEX])) {
      published(all); own(HIM); gone('all'); file([TWO], LATE)
      expect(read().said, String(all)).toEqual([['LL · 3 people', expect.stringContaining('Nomad'), 'deleted'], ['Nomad · LL', 'filed'], his])
    }
  })
})
describe('beside other inputs', () => {
  const other = (over: any = {}, people = [TWO, HEX]) => input('other', people, { ...KINDS.leave, endDate: 'Jul 16', at: 7, ...over })
  it('two leaves, each with a part, both deleted and filed again: each its own', () => {
    for (const turned of [false, true]) {
      published([HIM, TWO, THREE], () => { ins.push(other({ remarks: 'Home' }, [HEX, BOLT, 'ammo'])) })
      own(HIM); own(HEX, LATE, 'other'); gone('all'); gone('other')
      file([HIM, TWO, THREE], SHORTER); file([HEX, BOLT, 'ammo'], { remarks: 'Home', endDate: 'Jul 17' })
      if (turned) ins.reverse()
      expect(read().said).toEqual([['Hex · LL', 'his own now, 16:40–17:40'], ['LL · 2 people', 'Bolt, Cinder', '“Home till 16 Jul” → “Home till 17 Jul”'],
        ['LL · 2 people', 'Nomad, Vandal', '“till 16 Jul” → “till 15 Jul”'], ['Ranger · LL', 'his own now, 08:00–12:00']])
    }
  })
  it('one filed again is the leave it says most nearly: another leave, gone too, is not passed over for the one he left', () => {
    published([HIM, TWO, THREE], () => { ins.push(other({ remarks: 'Home', allday: false, s: 800, e: 900 }, [TWO, THREE])) })
    own(HIM); gone('all'); gone('other'); file([TWO, THREE], { remarks: 'Home', allday: false, s: 800, e: 930 })
    expect(read().said).toEqual([['LL · 2 people', 'Nomad, Vandal', 'End · 15:00 → 15:30'], ['LL · 2 people', 'Nomad, Vandal', 'deleted'], ['Ranger · LL', 'his own now, 08:00–12:00']])
  })
  it('another leave of one of them, deleted as well, takes nothing from the leave filed again: 3', () => {
    for (const all of orders([HIM, TWO, THREE])) {
      published(all, () => { ins.push(other({ allday: false, s: 800, e: 900 }, [all[0]!])) })
      own(HIM); gone('all'); gone('other'); file(all, SHORTER)
      expect(read().n, String(all)).toBe(3)
    }
  })
  it('a part on the day changes nothing of a leave nobody was cut from: it counts as it does with no part there', () => {
    const count = (part: boolean) => { published([HIM, TWO, THREE], () => { ins.push(other({}, [HEX, BOLT])) }); if (part) own(HIM); gone('other'); file([BOLT, HEX], SHORTER); return read().n }
    expect(count(true)).toBe(count(false) + 1)
    kind = KINDS['a meeting under Unavailable']
    const same = (part: boolean) => { published([HIM, TWO, THREE], () => { ins.push(input('other', [HEX, BOLT], { ...kind, title: 'Talk', at: 7 })) }); if (part) own(HIM); gone('other'); file([HEX, BOLT], { title: 'Talk', endDate: undefined }); return read().n }
    expect([same(false), same(true)], 'filed again the same').toEqual([0, 1])
  })
  it('a part of one leave is never another leave filed again', () => {
    published([HIM, TWO, THREE], () => { ins.push(other({ remarks: 'Home' }, [HIM, HEX])) })
    own(HIM); own(HEX, LATE, 'other'); gone('other')
    expect(read().said).toEqual([['Hex · LL', 'his own now, 16:40–17:40'], ['Ranger · LL', 'deleted'], ['Ranger · LL', 'his own now, 08:00–12:00']])
    published([HIM, TWO, THREE], () => { ins.push(other({ type: 'OL' }, [HIM, HEX])) })
    own(HIM, { type: 'OL' }); own(HEX, LATE, 'other'); gone('other')
    expect(read().said, 'made the kind the other is').toEqual([['Hex · OL', 'his own now, 16:40–17:40'], ['Ranger · LL', 'his own now, 08:00–12:00', 'LL → OL'], ['Ranger · OL', 'deleted']])
  })
  it('another meeting gone too, which the comparison never pairs with one filed again, does not keep the record from the one he left', () => {
    kind = KINDS['a meeting on the programme']
    published([HIM, TWO, THREE], () => { ins.push(input('other', [TWO, THREE], { ...kind, remarks: 'Home', s: 800, e: 860, endDate: 'Jul 16', at: 7 })) })
    own(HIM); gone('all'); gone('other'); file([TWO, THREE], { remarks: 'Home', s: 800, e: 890 })
    expect(read().said).toEqual([['Brief · 2 people · Times', 'Nomad, Vandal', 'Start · 10:00 → 13:20', 'End · 11:00 → 14:50'], ['Brief · 2 people', 'Nomad, Vandal', 'Remarks · “till 16 Jul” → “Home till 16 Jul”'],
      ['Brief · 2 people', 'Nomad, Vandal', 'on the programme → deleted'], ['Ranger · Brief', 'his own now, 08:00–12:00']])
  })
})
/* a leave the Leave War cuts goes on under another id. Where everyone in it has a copy, one of the copies is the leave (D4540) */
describe('the input gone and everyone in it with a copy of it: the number does not turn on whose copy goes on', () => {
  const copies = (people: string[], over: Record<string, any>) => { const w = structuredClone(rec('all')); gone('all'); for (const p of people) { const r = { ...structuredClone(w), iid: 'copy-' + p, ...over[p] }; setPeople(r, [p]); ins.push(r) } }
  const asked = (n: number, over: Record<string, any>, people = [HIM, TWO]) => { for (const all of orders(people)) { published(all); copies(all, over); const { n: got, said } = read(); expect(got, `${all}: ${JSON.stringify(said)}`).toBe(n) } }
  it('one with other hours, the other with other hours and a remark: 2', () => { asked(2, { [HIM]: HOURS, [TWO]: { ...HOURS, remarks: 'Mine' } }) })
  it('one with other hours, the other made another kind: 2', () => { asked(2, { [HIM]: HOURS, [TWO]: { type: 'OL' } }) })
  it('three of them, one as it was: the other two', () => { asked(2, { [HIM]: HOURS, [THREE]: LATE }, [HIM, TWO, THREE]) })
  it('a meeting of three, each at other hours: 3', () => { kind = KINDS['a meeting on the programme']; asked(3, { [HIM]: HOURS, [TWO]: LATE, [THREE]: { s: 700, e: 760 } }, [HIM, TWO, THREE]) })
  it('the copy that stands where the input stood is the input, though another says the same elsewhere (the place counts)', () => {
    kind = KINDS['a meeting under Unavailable']
    for (const all of orders([HIM, TWO])) { published(all); copies(all, { [HIM]: { acc: 'g' } }); expect(read().said).toEqual([['Ranger · Brief', 'his own now, 10:00–11:00', 'under Unavailable → on the programme']]) }
  })
  it('each made another kind, or put somewhere else: each has his part and nothing is left of the input to be "deleted": 2 (D4540)', () => {
    asked(2, { [HIM]: { ...HOURS, type: 'OL' }, [TWO]: { type: 'OL', remarks: 'Mine' } })
    expect(read().said).toEqual([['Nomad · LL', 'his own now, all day', 'LL → OL', 'Remarks · “till 16 Jul” → “Mine till 16 Jul”'], ['Ranger · LL', 'his own now, 08:00–12:00', 'LL → OL']])
    kind = KINDS['a meeting on the programme']
    asked(2, { [HIM]: { acc: 'u' }, [TWO]: { ...LATE, acc: 'u' } })
  })
  it('and a leave then filed for somebody else is his alone, never theirs filed again: 3', () => {
    published([HIM, TWO]); copies([HIM, TWO], { [HIM]: { type: 'OL' }, [TWO]: { type: 'OL' } }); file([HEX])
    expect(read().said).toEqual([['Hex · LL', 'filed'], ['Nomad · LL', 'his own now, all day', 'LL → OL'], ['Ranger · LL', 'his own now, all day', 'LL → OL']])
  })
  it('an input for one person has no parts: a copy of it made another kind is one deleted and one filed, as the comparison has it', () => {
    published([HIM]); copies([HIM], { [HIM]: { type: 'OL' } })
    expect(read().said).toEqual([['Ranger · LL', 'deleted'], ['Ranger · OL', 'filed']])
  })
  it('two copies for one person: 2, never emptied by the second', () => {
    published([HIM]); const w = structuredClone(rec('all')); gone('all')
    ins.push({ ...structuredClone(w), iid: 'copy1', ...HOURS }, { ...structuredClone(w), iid: 'copy2', ...LATE })
    expect(read().n).toBe(2)
  })
  it('the input still there for someone else: nobody\'s copy is the input: 3', () => {
    for (const all of orders([HIM, TWO])) {
      published(all); own(HIM, { by: 'ammo' }); const r = structuredClone(rec('all')); setPeople(r, [TWO]); Object.assign(r, { iid: 'own-' + TWO, type: 'OL' }); ins.push(r); setPeople(rec('all'), [HEX])
      expect(read().said, String(all)).toEqual([['LL', 'Hex added'], ['Nomad · LL', 'his own now, all day', 'LL → OL'], ['Ranger · LL', 'his own now, 08:00–12:00']])
    }
  })
})
it('a part of an input with no moment, which the comparison itself knows, beside another part: 2, and it is not filed as well', () => {
  published([HIM, TWO, THREE], () => { ins.push(input('old', [HEX, BOLT, 'ammo'], { title: 'Talk', acc: 'u', at: undefined })) })
  own(HIM); own(BOLT, LATE, 'old')
  expect(read().n).toBe(2)
})
describe('on a day that earns, with Bolt and Cinder behind ALL AVAIL: what the day earns is said once, on a line that moved it (D45, D114)', () => {
  const EARNS = 'what the day earns changes with it', CROWD = 'allavail'
  const earning = () => { HOOKS.oilDayISO = (di: number) => '2026-07-' + (13 + di); HOOKS.oilEarningDay = (di: number) => di === WED; HOOKS.oilSentinel = () => [BOLT, 'ammo'] }
  const saying = () => { const { n, said } = read(); return [n, said.filter(l => l.includes(EARNS)).map(l => l[0])] }
  beforeEach(() => { kind = KINDS['a meeting on the programme'] })
  it('on his line, wherever he stood in the meeting filed again', () => {
    for (const all of orders([HIM, TWO, THREE])) { published(all, earning); own(HIM); gone('all'); file(all, { s: 630, e: 690 }); expect(saying(), String(all)).toEqual([2, ['Ranger · Brief']]) }
  })
  it('the crowd behind a meeting filed again goes with it: nobody is told that who it stands for is gone', () => {
    for (const all of orders([HIM, TWO, CROWD])) for (const [asked, over] of [[1, {}], [2, { s: 630, e: 690 }]] as const) for (const people of [all, all.filter(p => p !== HIM)]) {
      published(all, earning); own(HIM); gone('all'); file(people, over)
      expect(saying(), `${all}, filed again for ${people}`).toEqual([asked, ['Ranger · Brief']])
    }
  })
  it('one who stood behind the crowd put in by name is one change, his line, also on a day that does not earn, where only the crowd moved', () => {
    for (const earns of [true, false]) {
      published([HIM, CROWD], () => { earning(); if (!earns) HOOKS.oilEarningDay = () => false }); setPeople(rec('all'), [HIM, CROWD, BOLT])
      expect(saying(), String(earns)).toEqual([1, earns ? ['Brief'] : []])   // a day that earns nothing says nothing of it
      expect(lines(), 'headed by the meeting (DR3 of D4295), it names him').toEqual([['Brief', 'Bolt added', ...(earns ? [EARNS] : [])]])
    }
  })
  it('a crowd gone with its meeting is said on that meeting\'s line, before one that was only re-timed', () => {
    published([HIM], () => { earning(); ins.push(input('crowd', [TWO, CROWD], { title: 'Talk', s: 800, e: 860, at: 7 })) }); rec('all').s = 610; gone('crowd')
    expect(saying()).toEqual([2, ['Talk · 2 people']])
  })
})
