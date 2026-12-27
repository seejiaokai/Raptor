// @vitest-environment jsdom
/* "PENDING" COUNTED THROUGH THE UNIT FUNCTION, BEHIND THE SWITCH ([DRAFT-COUNT-HANDOVER] step 2, 24 Dec 26). The switch ships ON
   since 27 Dec 26 (D4585: "new" went out, so "pending" is on alone, D4207). SAFEGUARD: passed before the change too. RED FIRST:
   failed before it. With it off, which only a test can do, nothing seen, stored or signed over moves by one byte: what the count
   said before is in testing/pendbefore.ts (testing/pendgolden.ts), written from the code as it was. ONE DIFFERENCE since, by his
   rulings and listed day by day: the word `no` in the OIL entry of a day that cannot earn (madeDays, below).
   The worked cases and their numbers: testing/pendcases.ts. The made-up days: testing/pendworld.ts. The count they are held
   against, written apart from the code: testing/pendcount.ts. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { readdirSync, readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { BEFORE as golden } from '../testing/pendbefore'
import * as inputsModule from './inputs'
import { ownInputOf } from './inputown'
import { DAYS } from './data'
import { HOOKS } from './hooks'
import { INPUTS, inpDetailKey } from './inputs'
import { splitWeek, joinWeek } from '../state/weekrows'
import { weekStashSnap } from '../state/store'
import { CURWEEK } from './waves'
import { alCount, alIssue, dayCurVer, dayDelta, dayDiscardCount, dayPendingItems, dayShownPendCount, daySnapOf, itemCounts, pendingInputIds, SCHED, setDayApproved, setSign, signClear, unpublishDay } from './publish'
import { pendListHTML } from '../ui/pendlist'
import { CASES, fixedDay, rec, runCase, wed } from '../testing/pendcases'
import { DAYS_MADE, goldenCase, goldenDay, issued } from '../testing/pendgolden'
import { countApart } from '../testing/pendcount'
import { oilEvidence } from './oilev'
import { anyPartDay, input, land, ownPartDay, randomDay, resetPendWorld, setPeople, shuffleInputs, signAll, source, turnPeople, WED } from '../testing/pendworld'

/* (found by a glob, so that this file could be run on the code before the switch existed) */
const sw = Object.values(import.meta.glob('./unitswitch.ts', { eager: true }))[0] as any
const turn = (on: boolean | null) => sw?.setUnitsV2ForTest(on)
const items = () => dayPendingItems(WED) as any[]
const on = () => { turn(true); return items() }
const text = (html: string) => { const d = document.createElement('div'); d.innerHTML = html; return d }
/* the lines of "To go out": the place, then each changed box as a person reads it */
const lines = () => [...text(pendListHTML(WED)).querySelectorAll('.pl-item')].map(l =>
  [l.querySelector('.pl-where')!.textContent, ...[...l.querySelectorAll(':scope > .pl-chg')].map(c => c.textContent)])

/* THE ONE DIFFERENCE FROM WHAT WAS WRITTEN DOWN (the look-back's R1-1, 28 Dec 26 — D2, D43, D142, D45, D103). A day that cannot earn
   now says so in its OIL key (oilev.ts oilEvidenceKey): without it a holiday declared or taken away on a published day with only
   ALL AVAIL on it left nothing waiting. So on a made-up day that cannot earn and whose crowd changed, the OIL entry that was already
   waiting carries `no` where nothing stood. What was written down is not touched: the word is taken out of each text, and all the
   rest must be what it was, to the byte. The days that carry it are held by number, with how often it stands in the items, in the
   list drawn (never: nobody reads it) and in what is stored and signed over (each side of the entry, in both). */
const CANNOT = '2026-07-15|no||', AS_WRITTEN = '2026-07-15|||'
function madeDays() {
  const said: string[] = [], word: Record<string, number[]> = {}
  for (let i = 0; i < DAYS_MADE; i++) {
    const times: number[] = []
    said.push(goldenDay(i, text => { const cut = text.split(CANNOT); times.push(cut.length - 1); return cut.join(AS_WRITTEN) }))
    if (!times.some(Boolean)) continue
    ;(word[times.join(' ')] ||= []).push(i)
    expect(oilEvidence(WED).earns, `day ${i} cannot earn`).toBe(false)
  }
  return { said, word }
}
/* the crowd left the day with its ALL AVAIL: one side of the entry has the word, the other is empty */
const CROWD_GONE = [99, 136, 269, 327, 440, 444, 454, 540, 655, 661, 707, 794, 874, 929, 937, 938, 1006, 1041, 1060, 1070, 1163, 1196]
/* another crowd, or fewer in it: both sides have it */
const CROWD_OTHER = [176, 318, 593, 646, 1000]

/* one moment, the same on every machine: an Unpublish writes the time down, and it is in what was written before */
beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(Date.UTC(2026, 6, 13, 1, 0, 0)) })
afterEach(() => { turn(null); resetPendWorld(); vi.useRealTimers() })

describe('the switch', () => {
  it('RED FIRST: ships ON (D4585), and a test that turns it leaves it on', () => {
    expect(sw, 'engine/unitswitch.ts').toBeTruthy()
    expect(sw.unitsV2()).toBe(true)
    turn(false); expect(sw.unitsV2()).toBe(false)
    turn(null); expect(sw.unitsV2()).toBe(true)
  })
  it('RED FIRST: nothing of the build, the machine or a setting is asked: it is on in every one', () => {
    const own = sources().find(s => s.f === 'engine/unitswitch.ts')!.code
    expect(own).not.toMatch(/import\.meta|process\.env|MODE|localStorage/)
    expect(own).toMatch(/let on = true/)
  })
  /* what the shipped builds are made with. A checkout may lack any of the second kind: the settings files and the hosting site's own */
  const settings = (dirs: string[]) => dirs.flatMap(d => existsSync(d) ? readdirSync(d).filter(f => /^\.env/.test(f) || f === 'vercel.json' || f === 'package.json').map(f => join(d, f)) : [])
  it('SAFEGUARD: no setting of a shipped build names it: the build scripts, the workflows, the hosting site\'s file, every .env file', () => {
    const files = ['package.json', 'vite.config.ts', '.env', '.env.production', '.env.powerapps.example', 'scripts/pa-publish.mjs', 'scripts/pa-publish-lib.mjs', 'scripts/pc-places.mjs']
      .concat(readdirSync('../.github/workflows').map(f => '../.github/workflows/' + f)).filter(existsSync)
    expect(files.length).toBeGreaterThan(4)
    for (const f of [...files, ...settings(['.', '..'])]) expect(readFileSync(f, 'utf8'), f).not.toMatch(/units[-_]v2/i)
    expect(settings(['no such folder']), 'none there: nothing to name it').toEqual([])
  })
  const sources = () => readdirSync('src', { recursive: true, encoding: 'utf8' }).map(f => f.replace(/\\/g, '/'))
    .filter(f => /\.tsx?$/.test(f) && !/\.test\.tsx?$/.test(f) && !f.startsWith('testing/')).map(f => ({ f, code: readFileSync(join('src', f), 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '') }))
  it('RED FIRST: nothing outside a test sets it, and only the counting body and the amendment\'s stamp read it', () => {
    const naming = (word: RegExp) => sources().filter(s => word.test(s.code)).map(s => s.f)
    expect(naming(/setUnitsV2ForTest/)).toEqual(['engine/unitswitch.ts'])
    expect(naming(/units[-_]v2|builtWithUnits/i), 'the special build is gone').toEqual([])
    expect(naming(/\bunitsV2\b/).sort()).toEqual(['engine/publish.ts', 'engine/unitswitch.ts'])
    const publish = sources().find(s => s.f === 'engine/publish.ts')!.code
    expect(publish.match(/\bunitsV2\(\)/g), 'the counting body, and the stamp').toHaveLength(2)
  })
  it('RED FIRST: no reader reaches the old grouping but through the switch', () => {
    const naming = (word: RegExp) => sources().filter(s => word.test(s.code)).map(s => s.f).sort()
    /* boardland asks where an Undo takes the view: it counts nothing */
    expect(naming(/\bcanonicalUnits\b/)).toEqual(['engine/canonical.ts', 'engine/publish.ts', 'ui/boardland.ts'])
    const publish = sources().find(s => s.f === 'engine/publish.ts')!.code
    for (const body of ['dayPendingItemsBefore', 'loadEditsBefore']) {
      expect(naming(new RegExp('\\b' + body + '\\b')), body).toEqual(['engine/publish.ts'])
      expect(publish.match(new RegExp('\\b' + body + '\\b', 'g')), `${body}: written once, reached once`).toHaveLength(2)
    }
    expect(publish.match(/\bcanonicalUnits\(/g), 'in the two bodies of before').toHaveLength(2)
  })
})

describe('OFF, for tests alone: the count of before, to the byte', () => {
  it('SAFEGUARD: every worked case: the items whole, the list drawn, the split, the discard count, what is stored and signed, the amendment and its withdrawal', () => {
    turn(false)
    for (const [name] of CASES) expect(goldenCase(name), name).toEqual(golden.cases[name])
  })
  it('SAFEGUARD: on the made-up days the items whole, the list drawn, the discard count, what is stored and signed', () => {
    turn(false)
    const { said, word } = madeDays()
    expect(said, 'the word taken out, all as it was').toEqual(golden.days)
    /* (387: the OIL entry is a line of its own there, so the items hold it too) */
    expect(word, 'the days that carry it').toEqual({ '0 0 2': [16, ...CROWD_GONE, 878].sort((a, b) => a - b), '0 0 4': CROWD_OTHER, '2 0 4': [387] })
    expect(new Set(golden.days.map(d => d.split(' ')[4])).size, 'different days').toBeGreaterThan(1000)
  }, 60000)
  it('SAFEGUARD: an amendment issued has no stamp of the new unit, nor has its withdrawal', () => {
    turn(false)
    runCase(CASES[1]![0])
    const { al, retired } = issued()
    expect([al.units, 'uv' in al, 'uv' in retired]).toEqual([3, false, false])
    /* not even an empty key, before anything is written out */
    const kept = Object.values(SCHED.retired as any)[0] as any
    expect(['uv' in kept, 'uv' in kept.rec]).toEqual([false, false])
  })
})

describe('ON: what is stored and what a signature binds to does not move', () => {
  it('SAFEGUARD: dayDelta and the signature\'s pending part are the ones of before, on every worked case and made-up day', () => {
    turn(true)
    for (const [name] of CASES) expect(goldenCase(name).kept, name).toBe(golden.cases[name].kept)
    const { said, word } = madeDays()
    for (let i = 0; i < DAYS_MADE; i++) expect(said[i]!.split(' ')[4], 'day ' + i).toBe(golden.days[i]!.split(' ')[4])
    /* (on, the items of 16 and 878 hold it, and those of 387 no longer do) */
    expect(word, 'the days that carry it').toEqual({ '0 0 2': CROWD_GONE, '0 0 4': [...CROWD_OTHER, 387].sort((a, b) => a - b), '1 0 2': [16, 878] })
  }, 60000)
  it('RED FIRST: an amendment stores the new number, its split and uv 2, and everything else as before; so does its withdrawal', () => {
    for (const [name, n] of CASES) {
      if (!n) continue
      turn(false); runCase(name); const old = issued()
      turn(true); runCase(name); const split = itemCounts(items()), now = issued()
      expect([now.al.units, now.al.uv], name).toEqual([n, 2])
      expect(now.al.ukinds, name).toEqual(split)
      expect(alCount(now.al)).toBe(n)
      const rest = ({ units: _u, ukinds: _k, uv: _v, rec: _r, ...x }: any) => x
      expect(JSON.stringify(rest(now.al)), name).toBe(JSON.stringify(rest(old.al)))
      expect([now.retired.units, now.retired.ukinds, now.retired.uv, now.retired.rec], name).toEqual([n, split, 2, now.al])
      expect(JSON.stringify(rest(now.retired)), name).toBe(JSON.stringify(rest(old.retired)))
    }
  }, 60000)
  /* (the Unpublish undone and redone by the app's own Undo: state/inputcount.test.ts) */
  it('RED FIRST: the stamp survives a save and a reload, and an Unpublish keeps the record whole', () => {
    turn(true)
    runCase('two in-time lines (D4197)')
    signAll(); alIssue(WED)
    const reload = () => { const b = JSON.parse(weekStashSnap()); return joinWeek(splitWeek(b, String(CURWEEK)), String(CURWEEK)) }
    const before = JSON.stringify(SCHED.als)
    expect(reload().a.map((a: any) => [a.units, a.uv])).toEqual([[2, 2]])
    unpublishDay(WED)
    const kept = Object.values(reload().rt)[0] as any
    expect([kept.units, kept.uv, kept.rec.uv]).toEqual([2, 2, 2])
    /* a withdrawal kept without its record has it made again from what was kept */
    const entry = Object.values(SCHED.retired as any)[0] as any, whole = entry.rec
    delete entry.rec
    expect((Object.values(reload().rt)[0] as any).rec.uv).toBe(2)
    entry.rec = whole
    /* what an Undo of the Unpublish has to put back is there whole */
    expect(JSON.stringify([kept.rec])).toBe(before)
  })
  it('SAFEGUARD: an amendment already issued keeps its number in either state, and one with none reads its record\'s length', () => {
    for (const state of [false, true]) {
      turn(state)
      expect(alCount({ units: 3, diff: [1] })).toBe(3)
      expect(alCount({ diff: [1, 2, 3, 4] })).toBe(4)
    }
  })
  it('SAFEGUARD: a sign-off box signed, cleared and signed again is nothing waiting, in either state (D4192)', () => {
    for (const state of [false, true]) {
      turn(state); fixedDay()
      setSign(WED, 'plan', 'stiff'); expect(items()).toEqual([])
      signClear(WED); expect(items()).toEqual([])
      setSign(WED, 'plan', 'bane'); expect(items()).toEqual([])
    }
  })
})

describe('ON: the number', () => {
  it('SAFEGUARD: a list the day carries and the stored comparison leaves out counts nothing, in either state: only its named parts are read', () => {
    for (const state of [false, true]) {
      turn(state); fixedDay()
      wed().aList = [{ rid: 'z1', who: 'glass', str: '07:00' }]
      expect([items(), dayDelta(WED), dayDiscardCount(WED)]).toEqual([[], [], 0])
      wed().ground.find((g: any) => g.rid === 'g1').str = '07:30'
      expect(items()).toHaveLength(1)
      delete wed().aList
    }
  })
  it.each(CASES.map(([name, n]) => [name, n] as const))('RED FIRST: %s: %i', (name, n) => {
    turn(true); runCase(name)
    const list = items()
    expect(list.map(x => [x.unit?.aspect, x.unit?.kind, x.unit?.boxes])).toHaveLength(n)
    expect([dayShownPendCount(WED), itemCounts(list).total, dayDelta(WED).length === 0]).toEqual([n, n, n === 0])
    expect(list.every(x => x.unit), 'each says its unit').toBe(true)
    if (n) expect(pendListHTML(WED)).toContain(`· ${n} change${n === 1 ? '' : 's'}<`)
  })
  it('RED FIRST: an input whose row does not hold the people its record names is said, never 0 beside what is stored', () => {
    turn(true); fixedDay()
    wed().ground.find((g: any) => g.src === 'many').more.pop()
    expect(dayDelta(WED)).not.toEqual([])
    expect(items().map(x => [x.unit.aspect, x.unit.kind])).toEqual([['who', 'out']])
    rec('many').remarks = 'Room 4'
    expect(items().map(x => [x.unit.aspect, x.unit.kind]), 'and beside a change of the input itself').toEqual([['what', undefined], ['who', 'out']])
  })
  it('RED FIRST: a person given his own part is one line that says so (D736)', () => {
    turn(true); runCase('a person given his own part of a leave (D736)')
    expect(items().map(x => x.pp)).toEqual([{ p: 'romeo', role: 'off' }])
    expect(lines()[0]![1]).toMatch(/^his own now, 08:00/)
  })
  it('RED FIRST: a person\'s own part once rejected is off the day: he is out, and someone else put in replaces him (D736, D4166, D174)', () => {
    turn(true); runCase('a person given his own part and someone else put in (D4166)')
    expect(items().map(x => x.unit.kind).sort()).toEqual(['in', 'move'])
    rec('cut').acc = 'r'
    expect(items().map(x => x.unit.kind)).toEqual(['replace'])
  })
  it('RED FIRST: an input deleted whose row stands on without it, as a load leaves it, is 1; what is done to that row counts beside it (D114)', () => {
    turn(true); fixedDay()
    INPUTS.splice((INPUTS as any[]).indexOf(rec('many')), 1)
    land()
    const issuedRow = (daySnapOf(WED, dayCurVer(WED)) as any).d.ground.find((g: any) => g.src === 'many')
    wed().ground.push({ ...structuredClone(issuedRow), kept: true })
    expect(items().map(x => [x.unit.aspect, x.unit.item])).toEqual([['remove', 'iu:many']])
    wed().ground.at(-1).more.pop()
    expect(items().map(x => x.unit.aspect).sort()).toEqual(['remove', 'who'])
    wed().waves[0].formations[0].aircraft[0].w = 'pike'
    expect(items().filter(x => x.unit.aspect === 'who').map(x => x.unit.kind).sort(), 'he still stands on the row').toEqual(['in', 'out'])
  })
  it('RED FIRST: an input with no row here, its filing moved while it stays: its times and its words ride that one line, a person apart (D114)', () => {
    turn(true); fixedDay()
    Object.assign(rec('solo'), { acc: 'u', s: 810, remarks: 'Bring card' })
    expect(items().map(x => [x.kind, x.unit.item])).toEqual([['input', 'iu:solo']])
    expect(lines()).toEqual([['Saber · Handover', 'on the programme → under Unavailable', 'Start · 13:20 → 13:30', 'Remarks · “till 16 Jul” → “Bring card till 16 Jul”']])
    setPeople(rec('solo'), ['stiff', 'glass'])
    expect(items().map(x => x.unit.aspect)).toEqual(['what', 'who'])
  })
  it('RED FIRST: "Discard N edits" counts in the same unit what the load would put back; a load never changes an input', () => {
    turn(true)
    const inputsFrom = CASES.findIndex(c => c[0].startsWith('an input filed'))
    CASES.forEach(([name, n], i) => {
      runCase(name)
      expect(dayDiscardCount(WED), name).toBe(i < inputsFrom ? n : golden.cases[name].discard)
    })
  })
  it('RED FIRST: the split by kind: orders of rows, waves and jets are reorders, what is an input\'s its own, the rest changes', () => {
    turn(true)
    const split = (name: string) => { runCase(name); const { add, del, chg, mov, inp } = itemCounts(items()); return { add, del, chg, mov, inp } }
    const none = { add: 0, del: 0, chg: 0, mov: 0, inp: 0 }
    expect(split('the two waves in another order (D4165)')).toEqual({ ...none, mov: 1 })
    expect(split('a crowd in another order (D4165)')).toEqual({ ...none, chg: 1 })
    expect(split('the in-time lines in another order (D4293)')).toEqual({ ...none, chg: 1 })
    expect(split('two in-time lines (D4197)')).toEqual({ ...none, chg: 2 })
    expect(split('a row removed (D4165)')).toEqual({ ...none, del: 1 })
    /* as the board's ✕ does it: the row goes with the filing. Where the row still stands it is the filing alone. */
    expect(split('an input taken off the programme (D114)')).toEqual({ ...none, inp: 1 })
    wed().ground = wed().ground.filter((g: any) => g.src !== 'many')
    expect([items().length, itemCounts(items()).del]).toEqual([1, 1])
    expect(split('an input filed, its row landing (D114)')).toEqual({ ...none, add: 1 })
    expect(split('a leave filed (D4165)')).toEqual({ ...none, inp: 1 })
    expect(split('the time and remark of an input (D4165)')).toEqual({ ...none, inp: 2 })
    expect(split('one replaced, others staying, and the start moved, with a row (D4166)')).toEqual({ ...none, inp: 2 })
    expect(split('dragged from a jet, with a row (D109)')).toEqual({ ...none, inp: 1 })
  })
})

describe('ON, on the made-up days', () => {
  it('RED FIRST: never 0 beside a change, the number a count written apart gives, nobody counted twice, the same inputs marked', () => {
    const different = new Set<string>(), numbers = new Map<number, number>()
    for (let i = 0; i < DAYS_MADE; i++) {
      turn(false); randomDay(i)
      const marked = [...pendingInputIds(WED)].sort()
      const list = on(), stored = dayDelta(WED), snap: any = daySnapOf(WED, dayCurVer(WED))
      different.add(JSON.stringify(stored))
      expect(list.length === 0, `day ${i}: ${JSON.stringify(stored)}`).toBe(stored.length === 0)
      const oil = list.filter(x => x.axis === 'oil').length
      numbers.set(list.length, (numbers.get(list.length) ?? 0) + 1)
      expect(list.length - oil, `day ${i}: ${JSON.stringify(list.map(x => [x.kind, x.unit]))}`).toBe(countApart(snap.d, DAYS[WED], snap.inp, INPUTS as any[]))
      const ends = list.filter(x => x.unit.aspect === 'who').flatMap(x => x.unit.boxes.flatMap((b: any) => [b.from && `${b.addr} ${!!b.was} left ${b.from}`, b.to && `${b.addr} came ${b.to}`])).filter(Boolean)
      expect(new Set(ends).size, `day ${i}: ${ends}`).toBe(ends.length)
      expect([...pendingInputIds(WED)].sort(), `day ${i}: the Unavailable rows' marks (D1784)`).toEqual(marked)
      expect(list.every(x => x.unit), `day ${i}: each says its unit`).toBe(true)
      expect(text(pendListHTML(WED)).querySelectorAll('.pl-item'), `day ${i}: and has its line`).toHaveLength(list.length)
    }
    expect(different.size, 'different days').toBeGreaterThan(1000)
    expect(Math.max(...numbers.keys())).toBeGreaterThan(5)
  }, 90000)
  it('RED FIRST: people given a part of their own (D736): the number counted apart, a line for each part, its row never a row added, the same inputs marked', () => {
    const different = new Set<string>(), met = { row: 0, seat: 0, rejected: 0, off: 0, oil: 0, leave: 0, meeting: 0, duty: 0, two: 0 }
    for (let i = 0; i < 1200; i++) {
      turn(false); ownPartDay(i)
      const marked = [...pendingInputIds(WED)].sort()
      const list = on(), stored = dayDelta(WED), snap: any = daySnapOf(WED, dayCurVer(WED)), live = INPUTS as any[]
      different.add(JSON.stringify(stored))
      expect(list.length, `day ${i}: ${JSON.stringify(list.map(x => [x.kind, x.unit]))}`).toBe(countApart(snap.d, DAYS[WED], snap.inp, live, HOOKS.oilEarningDay!(WED)))
      /* his part, cut from an input that named him when the day went out: alone in it, on this day, and not rejected */
      const parts = live.filter(r => r.iid.startsWith('own') && r.acc !== 'r' && r.date !== 'Jul 16' && r.people.length === 1 && Object.values(snap.inp).some((w: any) => w.at === r.at && w.people.some((x: any) => x.p === r.people[0].p)
        && !live.some(y => y.iid === w.iid && (y.endDate || y.date) !== 'Jul 14' && y.date !== 'Jul 16' && y.people.some((x: any) => x.p === r.people[0].p))))
      expect(list.filter(x => x.own).map(x => x.own.iid).sort(), `day ${i}`).toEqual(parts.map(r => r.iid).sort())
      expect(lines().filter(l => /^his own now, /.test(String(l[1]))), `day ${i}`).toHaveLength(parts.length)
      for (const x of list) {
        if (x.kind !== 'add') continue
        const row = wed().ground[+(/^gr:\d+\.(\d+)\.prog$/.exec(x.addr)?.[1] ?? -1)]
        expect(parts.some(r => r.iid === row?.src), `day ${i}: ${x.addr}`).toBe(false)
      }
      expect([...pendingInputIds(WED)].sort(), `day ${i}: the Unavailable rows' marks (D1784)`).toEqual(marked)
      const him = new Set(parts.map(r => r.people[0].p))
      if (parts.some(r => wed().ground.some((g: any) => g.src === r.iid))) met.row++
      if (list.some(x => x.unit.aspect === 'who' && x.kind !== 'input' && x.unit.boxes.some((b: any) => him.has(b.to) || him.has(b.from)))) met.seat++
      if (live.some(r => r.iid.startsWith('own') && r.acc === 'r')) met.rejected++
      if (list.some(x => x.own && (!x.now || x.now.acc === 'r'))) met.off++
      if (parts.length && list.some(x => x.axis === 'oil' || x.oilFold)) met.oil++
      if (parts.some(r => r.type === 'LL')) met.leave++
      if (parts.some(r => r.type === 'Meeting')) met.meeting++
      if (parts.some(r => r.type === 'OD')) met.duty++
      if (parts.length > 1) met.two++
    }
    expect(different.size, 'different days').toBeGreaterThan(1100)
    for (const [what, n] of Object.entries(met)) expect(n, 'days with ' + what).toBeGreaterThan(50)
  }, 90000)
  it('every other way a part of his own comes about or fares (D4540): the number counted apart, what the day earns with it, the same however the inputs are listed and whoever stands first in them', () => {
    const different = new Set<string>(), met: Record<string, number> = {}, saidOnHis = { oil: 0 }
    let open = 0, first = 0
    for (let i = 0; i < 1500; i++) {
      turn(true)
      const { did, earns } = anyPartDay(i), list = items(), stored = dayDelta(WED), snap: any = daySnapOf(WED, dayCurVer(WED)), live = INPUTS as any[]
      different.add(JSON.stringify(stored))
      for (const what of new Set(did)) met[what] = (met[what] ?? 0) + 1
      const apart = () => countApart(snap.d, DAYS[WED], snap.inp, live, earns)
      expect(list.length, `day ${i}, ${did}: ${JSON.stringify(list.map(x => [x.kind, x.unit]))}`).toBe(apart())
      expect(list.length === 0, `day ${i}`).toBe(stored.length === 0)
      const own = list.filter(x => x.own).map(x => x.own.iid)
      expect(new Set(own).size, `day ${i}: one line a part`).toBe(own.length)
      expect([...pendingInputIds(WED)], `day ${i}: and its mark (D1784)`).toEqual(expect.arrayContaining(own))
      if (list.some(x => x.own && x.oilFold)) saidOnHis.oil++
      /* a leave gone that nobody was cut from: which of the leaves filed by hand it goes on as is the comparison's own choice
         (inputs.ts frozenInputMatch, step 4), the first in the list of those with its first person. Nothing of an input that
         somebody has a part of is left to that */
      const kindOf = (r: any) => /^ATT/.test(r.type) ? 'ATT' : r.type, whole = Object.values(snap.inp).filter((w: any) => w.acc === '' && !live.some(r => r.iid === w.iid && r.date !== 'Jul 16') && !list.some(x => x.own && x.was.iid === w.iid)) as any[]
      if (whole.some(w => live.filter(r => !snap.inp[r.iid] && r.acc === '' && !own.includes(r.iid) && kindOf(r) === kindOf(w) && r.people[0].p === w.people[0].p).length > 1)) { open++; continue }
      const his = () => JSON.stringify(lines().filter(l => /^his own now, /.test(String(l[1]))).sort()), said = his()
      if (own.length) expect(said, `day ${i}: a line a part`).not.toBe('[]')
      shuffleInputs(i)
      expect([items().length, apart()], `day ${i}, ${did}: shuffled`).toEqual([list.length, list.length])
      expect(his(), `day ${i}: shuffled, the same parts in the same words`).toBe(said)
      /* everyone in another place in every input, as the day went out and now */
      turnPeople(i, Object.values(snap.inp))
      expect(daySnapOf(WED, dayCurVer(WED)), 'the issued copy itself').toBe(snap)
      if (!whole.length) first++
      expect(items().length, `day ${i}, ${did}: others first`).toBe(whole.length ? apart() : list.length)
    }
    expect(different.size, 'different days').toBeGreaterThan(1400)
    expect(open, 'days left open by the comparison').toBeLessThan(15)
    expect(first, 'days with nothing left to who stands first').toBeGreaterThan(1000)
    expect(Object.keys(met)).toHaveLength(25)
    for (const [what, n] of Object.entries({ ...met, ...saidOnHis })) expect(n, 'days with ' + what).toBeGreaterThan(50)
  }, 90000)
})

/* each of these was a fault no test saw (read 1, 24 Dec 26): the change planted, the number moved or a change went unsaid */
describe('ON: the number, where a reader\'s planted faults went unseen', () => {
  const day = (before: () => void, act: () => void) => { turn(true); fixedDay(); before(); land(); signAll(); act(); return items() }
  /* published again with one more input */
  const withInput = (r: any) => () => { INPUTS.push(r); unpublishAll(); land(); republish() }
  const unpublishAll = () => { (SCHED.dayOK as any)[WED] = false }
  const republish = () => { signAll(); setDayApproved(WED, true) }
  const trip = (over: any = {}) => input('trip', ['snap', 'wolf'], { title: 'Trip', s: 900, e: 960, date: 'Jul 14', endDate: 'Jul 16', ...over })
  const spoken = (list: any[]) => list.map(x => [x.kind, x.unit.aspect]).sort()
  it('an input whose row lands with no change of its filing is whole: its new time and title ride that 1 (D114)', () => {
    const list = day(withInput(trip()), () => { Object.assign(rec('trip'), { date: 'Jul 15', s: 910, title: 'Course' }); land() })
    expect(spoken(list)).toEqual([['add', 'add']])
    expect(lines()).toEqual([['Course · 2 people', 'on the programme', 'Start · 15:00 → 15:10', 'Trip → Course']])
  })
  it('a row taken off and put on again for the same input is no change by itself: its time and its title are 2, a person put in alone 1', () => {
    const again = () => { const g = wed().ground.find((x: any) => x.src === 'many'); g.rid = 'again' }
    expect(spoken(day(() => {}, () => { Object.assign(rec('many'), { s: 730, title: 'Review' }); land(); again() }))).toEqual([['input', 'what'], ['input', 'when']])
    expect(spoken(day(() => {}, () => { setPeople(rec('many'), ['pike', 'split', 'rocky', 'drill']); land(); again() }))).toEqual([['input', 'who']])
  })
  it('and beside it another row of that input, changed by hand, is still said: never 0 beside a stored change', () => {
    const twice = () => { unpublishAll(); wed().ground.push({ ...structuredClone(wed().ground.find((x: any) => x.src === 'many')), rid: 'second' }); republish() }
    const list = day(() => {}, () => { twice(); setPeople(rec('many'), ['pike', 'split', 'rocky', 'drill']); const [first, second] = wed().ground.filter((x: any) => x.src === 'many'); first.rid = 'again'; second.rmks = 'Late' })
    expect(list.flatMap(x => x.unit.boxes.map((b: any) => b.to))).toContain('Late')
  })
  it('a row that says something else than its input, beside a person put in, is a line of its own', () => {
    const list = day(() => {}, () => { setPeople(rec('many'), ['pike', 'split', 'rocky', 'drill']); land(); wed().ground.find((x: any) => x.src === 'many').str = '12:30' })
    expect(spoken(list)).toEqual([['input', 'when'], ['input', 'who']])
    expect(lines()).toContainEqual(['Safety brief · 4 people', 'Start · 12:00 → 12:30'])
  })
  it('a person stored by his callsign is the same person, and that alone still has its line: never 0 beside a stored change', () => {
    expect(day(() => {}, () => { setPeople(rec('solo'), ['Saber', 'drill']) }).map(x => x.unit.boxes.map((b: any) => b.to || b.from))).toEqual([['drill']])
    const list = day(() => {}, () => { setPeople(rec('solo'), ['Saber']) })
    expect([list.length, dayDelta(WED).length, list[0].unit.aspect]).toEqual([1, 1, 'what'])
  })
  it('an input put under Unavailable while its old row stands on, dead: what is done to that row counts beside it', () => {
    const list = day(() => {}, () => { const g = structuredClone(wed().ground.find((x: any) => x.src === 'many')); rec('many').acc = 'u'; land(); wed().ground = wed().ground.filter((x: any) => x.src !== 'many').concat({ ...g, kept: true }) })
    expect(spoken(list)).toEqual([['input', 'what']])
    wed().ground.at(-1).more.pop()
    expect(spoken(items())).toEqual([['input', 'what'], ['people', 'who']])
  })
  it('a part of his own whose input was deleted, its row standing on as a load leaves it: both are said', () => {
    const list = day(() => {}, () => {
      const g = structuredClone(wed().ground.find((x: any) => x.src === 'many'))
      const own = Object.assign(ownInputOf(rec('many'), 'split'), { s: 480, e: 500 }); own.iid = 'own'
      INPUTS.splice((INPUTS as any[]).indexOf(rec('many')), 1); land(); wed().ground.push({ ...g, kept: true })
    })
    expect(list.map(x => [x.unit.aspect, x.own?.iid]).sort()).toEqual([['remove', undefined], ['who', 'own']])
    wed().ground.at(-1).more.pop()
    expect(items().map(x => [x.unit.aspect, x.own?.iid]).sort(), 'and what is done to that row').toEqual([['remove', undefined], ['who', undefined], ['who', 'own']])
  })
})

describe('an input\'s details in two parts, its times and its words', () => {
  const parts = () => inputsModule as any
  const keys = (r: any) => [parts().inpWhenKey(r), parts().inpWhatKey(r)]
  it('RED FIRST: two inputs have the same details, their people aside, exactly when both parts are the same (D948)', () => {
    const { pick, rnd } = source(7), seen = new Set<string>()
    const bare = (r: any) => inpDetailKey({ ...r, person: '', people: [] })
    const made = () => input('x', [pick(['bane', 'pike'])], {
      type: pick(['Meeting', 'Training', 'Attach', 'LL', 'ATT C', 'SANS Availability', 'Other']), title: pick(['', '', 'Dentist']), to: pick(['', '149']),
      remarks: pick(['', 'Las Vegas', 'Las Vegas till 17 Jul', 'till 17 Jul', 'Las Vegas till 16 Jul', 'till 17 Jul then home', 'stay till late', ' till 17 Jul']),
      endDate: pick(['Jul 15', 'Jul 16', 'Jul 17', 'Jan 4']), allday: !!rnd(2), half: pick(['', 'am', 'pm']), s: pick([600, 610]), e: pick([660, 670]),
      till: pick([undefined, true, false]), noTill: pick([undefined, true]), acc: pick(['', 'g', 'u']),
      ...(rnd(4) ? {} : { cx: true, cxr: pick(['', 'WX']) }), ...(rnd(4) ? {} : { info: true }), ...(rnd(4) ? {} : { sans: { f: true } }), ...(rnd(4) ? {} : { late: 1, flag: true }) })
    const some = Array.from({ length: 700 }, made)
    for (const a of some) for (const b of some.slice(0, 200)) {
      const [k, l] = [keys(a), keys(b)]
      if ((bare(a) === bare(b)) !== (k[0] === l[0] && k[1] === l[1])) expect({ a, b, k, l, detail: [bare(a), bare(b)] }).toBe('the same answer both ways')
    }
    for (const a of some) seen.add(bare(a))
    expect(seen.size, 'different inputs').toBeGreaterThan(400)
  })
  it('RED FIRST: every field the detail key reads is in one of the two parts: asked of the key itself, so a new one is asked too', () => {
    /* what the key reads off a record, met by reading it: a field added to the key is found here by itself */
    const read = new Set<string>(), watch = (r: any) => new Proxy(r, { get: (t, k) => { if (typeof k === 'string') read.add(k); return t[k] } })
    const bases = [{}, { type: 'Attach', title: '', to: '149' }, { type: 'SANS Availability', title: '', sans: { f: true } }, { type: 'LL', title: '', allday: true, endDate: 'Jul 16' }, { cx: true, cxr: 'WX' }, { type: 'LL', title: '', half: 'am' }]
      .map(over => input('x', ['bane'], { title: 'Dentist', remarks: 'Room 4', ...over }))
    for (const r of bases) inpDetailKey(watch(r))
    const values = [undefined, null, '', 'x', 'WX', 'am', 'pm', '149', 'LL', 'OL', 'Meeting', 'Attach', 'SANS Availability', 'Jul 14', 'Jul 16', 'Jul 17', 'Hold till 10 pax', 0, 1, 600, 610, 660, 2027, true, false, {}, { f: true }, { o: true }, [], ['x']]
    const bare = (r: any) => inpDetailKey({ ...r, person: 'bane', people: [{ p: 'bane' }] }), moved = new Set<string>()
    for (const field of read) for (const r of bases) for (const value of values) {
      if (field === 'person' || field === 'people') continue
      const now = { ...r, [field]: value }, [k, l] = [keys(r), keys(now)], same = bare(r) === bare(now)
      expect(k[0] === l[0] && k[1] === l[1], `${field}: ${JSON.stringify(r[field])} to ${JSON.stringify(value)} on ${JSON.stringify(r)}`).toBe(same)
      if (!same) moved.add(field)
    }
    /* each of them met: one that none of the values above moves would be read here and tested by nothing */
    expect([...read].filter(f => !moved.has(f) && f !== 'person' && f !== 'people'), 'read, and moved by nothing above').toEqual([])
    expect(read.size).toBeGreaterThan(14)
  })
  it('RED FIRST: "till" in a remark is a date only where a month follows (D948)', () => {
    const r = input('x', ['bane'], { remarks: 'Hold till 10 pax' }), was = keys(r), now = keys({ ...r, remarks: 'Hold till 12 pax' })
    expect([now[0] === was[0], now[1] === was[1]]).toEqual([true, false])
    expect(['Hold till 10 pax', 'till 9 men', 'till 17 July', 'till 17 Jul'].map(remarks => (parts().remarkParts({ ...r, type: 'SANS Availability', remarks }) as any).till)).toEqual(['', '', '', 'till 17 Jul'])
  })
  it('RED FIRST: which part holds what: the clock and the printed last day, and the rest', () => {
    const r = input('x', ['bane'], { type: 'LL', title: '', allday: true, endDate: 'Jul 16', remarks: 'Las Vegas' }), was = keys(r)
    const moves = (over: any) => { const now = keys({ ...r, ...over }); return [now[0] !== was[0], now[1] !== was[1]] }
    expect(moves({ endDate: 'Jul 17' })).toEqual([true, false])
    expect(moves({ allday: false })).toEqual([true, false])
    expect(moves({ half: 'am' })).toEqual([true, false])
    expect(moves({ remarks: 'Home' })).toEqual([false, true])
    expect(moves({ type: 'OL' })).toEqual([false, true])
    expect(moves({ cx: true, cxr: 'WX' })).toEqual([false, true])
    expect(moves({ info: true })).toEqual([false, true])
    expect(moves({ sans: { f: true } })).toEqual([false, true])
    expect(moves({ people: [{ p: 'pike' }], acc: 'u', documents: ['x'], mod: 'now' })).toEqual([false, false])
    /* the date typed into the remark prints as the date does: no change (D948) */
    expect(moves({ remarks: 'Las Vegas till 16 Jul' })).toEqual([false, false])
  })
})

describe('ON: the lines of "To go out", in the approved pictures\' words (D4295)', () => {
  const said = (act: () => void) => { turn(true); fixedDay(); act(); land(); return lines() }
  const flight = () => wed().waves[0].formations[0]
  it('RED FIRST: a slipped flight: one line, every time old then new (picture flight-out)', () => {
    expect(said(() => Object.assign(flight(), { br: '08:15', to: '09:45', ld: '10:45' }))).toEqual([['VL BFM · Times', 'Brief · 07:40 → 08:15', 'Take-off · 09:00 → 09:45', 'Landing · 10:00 → 10:45']])
  })
  it('RED FIRST: a replacement names both, and a later start is a line of its own (picture replace; D4166)', () => {
    const two = said(() => { rec('one').people = [{ p: 'pike' }]; rec('one').person = 'pike'; rec('one').s = 630 })
    expect(two.sort()).toEqual([['Dentist', 'Nomad replaces Ranger'], ['Dentist', 'Start · 10:00 → 10:30']].sort())
    expect(said(() => { flight().aircraft[0].p = 'drill' })).toEqual([['VL BFM · #1 FCP', 'Ledger replaces Basher']])
  })
  it('RED FIRST: a wave\'s lines, each by itself (picture wave; D4197, D4210)', () => {
    expect(said(() => { wed().waves[0].intimes = ['VL 06:15', 'RU 07:45', 'ALL 05:00'] }).sort()).toEqual([['AM · In-time', 'RU 07:00 → RU 07:45'], ['AM · In-time', 'VL 06:00 → VL 06:15'], ['AM · In-time added', 'ALL 05:00']].sort())
    expect(said(() => { wed().waves[0].intimes.pop() })).toEqual([['AM · In-time removed', 'RU 07:00']])
    expect(said(() => { wed().waves[0].traffic.pop() })).toEqual([['AM · traffic removed', 'HELO 1100']])
  })
  it('RED FIRST: the same lines in another order (picture order; D4293)', () => {
    expect(said(() => { wed().waves[0].intimes.reverse() })).toEqual([['AM · In-time · order changed', 'VL 06:00, RU 07:00 → RU 07:00, VL 06:00']])
  })
  it('RED FIRST: a move says from where to where, an input\'s end by its own name (D109)', () => {
    expect(said(() => { flight().aircraft[0].p = ''; wed().dutywaves[0].rows[0].id = 'glass' })).toEqual([['Basher', 'VL BFM · #1 FCP → SOF']])
    expect(said(() => { flight().aircraft[0].p = ''; rec('many').people.push({ p: 'glass' }) })).toEqual([['Basher', 'VL BFM · #1 FCP → Safety brief']])
    expect(said(() => { flight().aircraft[0].w = 'pike'; rec('many').people.shift(); rec('many').person = 'split' })).toEqual([['Nomad', 'Safety brief → VL BFM · #1 RCP']])
  })
  it('RED FIRST: an input\'s times and its words: two lines, each box old then new, headed by its title as drawn (DR3, D4295); the date it prints with its times (D4165, D189)', () => {
    expect(said(() => Object.assign(rec('one'), { s: 630, e: 690, remarks: 'Bring card' }))).toEqual([['Dentist · Times', 'Start · 10:00 → 10:30', 'End · 11:00 → 11:30'], ['Dentist', 'Remarks · (no remarks) → “Bring card”']])
    expect(said(() => { rec('solo').endDate = 'Jul 17' })).toEqual([['Handover', '“till 16 Jul” → “till 17 Jul”']])
    expect(said(() => { rec('one').flag = true })).toEqual([['Dentist', 'not flagged → flagged']])
  })
  it('RED FIRST: every line about a place that is still drawn can be tapped, and one about a row that is gone cannot', () => {
    for (const [name] of CASES) {
      turn(true); runCase(name)
      for (const it of items()) for (const k of it.jump) expect(typeof k === 'string' && k !== '', `${name}: ${k}`).toBe(true)
    }
    const buttons = (name: string) => { runCase(name); return [...text(pendListHTML(WED)).querySelectorAll('.pl-item')].map(x => x.tagName) }
    expect(buttons('a slipped flight: brief, take-off and landing (D4165)')).toEqual(['BUTTON'])
    expect(buttons('the time and remark of an input (D4165)')).toEqual(['BUTTON', 'BUTTON'])
    expect(buttons('a row removed (D4165)')).toEqual(['DIV'])
  })
  it('RED FIRST: no line is without words, on any made-up day', () => {
    turn(true)
    for (let i = 0; i < 400; i++) {
      randomDay(i)
      for (const l of lines()) expect(l[0] && (l.length > 1 && l.slice(1).every(Boolean)) || /order changed|stand for|earns/.test(String(l[0])), `day ${i}: ${JSON.stringify(l)}`).toBeTruthy()
      expect(pendListHTML(WED)).not.toMatch(/undefined|\[object|␟/)
    }
  }, 60000)
})
