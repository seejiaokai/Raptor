/* BEFORE A MAN IS PUT ON AN SC SEAT, THE CREW LIST ASKS ABOUT CREW REST THE WAY THE WARNING LIST WILL
   ([SC-PICKER-INTIME-REST], Sol 6.1's read of the crew-rest fix, 6 Oct 26).

   An SC line's B box is its crew's IN-TIME (owner, 24 Aug 26): typed, it is the report the crew-rest rule measures to.
   The crew list's own SC check compared a man's clearance with the shift's START only, and the shared pre-drop
   question (validate.ts restIfPlaced) measured from a sibling event of kind `fly` — which an SC seat never has — so a
   man clear at 12:30 was offered an SC seat with a typed 05:00 in-time without a word, and the breach appeared the
   moment he was placed. With the shift's times cleared (no start to compare with at all) the same.

   What this pins:
     - a MAIN sibling seated, B 05:00, shift 13:00–19:00: the crew list says "crew rest — not clear until 12:30"
       before the drop, and the sentence the question carries is the placed warning's own, word for word;
     - the same with the shift's start and end blank;
     - forward: an SC shift ending late against his early report tomorrow is said before the drop too;
     - THE NEGATIVE CONTROL: an SC SPARE carries no crew rest, and the sibling is found by formation — a spare seat
       must not borrow the MAIN's answer, from the question itself or from the crew list;
     - the half left as it was: the shift-start check (no B typed).
   CHANGED 26 Dec 26 ([SC-PICKER-TYPED-B]; his D2064: an SC MAIN's crew rest is measured to its typed B or rally): the
   FIRST man on a line is asked too, on SC, AVALON and BB. With nobody on it to measure from, the list knew the START
   alone. His report tomorrow is still not asked there, nor an empty flying line at all ([REST-FIRST-CREW-HINT]). */
import { beforeEach, describe, expect, it } from 'vitest'
import { DAYS } from './data'
import { INPUTS } from './inputs'
import { validate, WARN, restIfPlaced } from './validate'
import { VCONF } from './rules'
import { makeStandalone } from './waves'
import { hm24 } from './time'
import { slotBar } from './avail'

const X = 'split'          // idle across the seed week; SC DAY and NIGHT current, so currency never speaks first
const SIB = 'bullet'       // the man already on the shift
const MON = 0, TUE = 1, WED = 2
const DSNAP = JSON.stringify(DAYS), ISNAP = JSON.stringify(INPUTS)
beforeEach(() => {
  DAYS.length = 0; JSON.parse(DSNAP).forEach((d: any) => DAYS.push(d))
  INPUTS.length = 0; JSON.parse(ISNAP).forEach((r: any) => INPUTS.push(r))
})

const line = (cs: string, to: string, ld: string, who = X): any =>
  ({ cs, msn: 'BFM', to, ld, aircraft: [{ p: who, w: '', area: '', rmks: '', opts: {} }] })
const add = (di: number, w: any) => { (DAYS[di] as any).waves.push(w); return (DAYS[di] as any).waves.length - 1 }
/* Monday: he lands 22:30; the debrief pad ends his day; twelve hours on is when he is clear on Tuesday */
const LAND = 22 * 60 + 30
const clear = () => LAND + VCONF.debrief + VCONF.crewRest - 1440
const lateMonday = () => add(MON, { label: 'ZM', night: false, intimes: [], traffic: [], formations: [line('ZM', '21:00', '22:30')] })
/* Tuesday: an SC wave; `fi` 0 is the AM line, 1 the PM line; rows 0–1 are MAIN, 2–3 SPARE */
const scWave = (fi: number, to: string, ld: string, br: string, sibling = true) => {
  const w: any = makeStandalone('sc'), f = w.formations[fi]
  f.to = to; f.ld = ld; f.br = br
  if (sibling) f.aircraft[0].w = SIB
  const gi = add(TUE, w)
  return { f, main: `${TUE}.${gi}.${fi}.1.p`, spare: `${TUE}.${gi}.${fi}.2.p`,
    seatMain: () => { f.aircraft[1].p = X }, seatSpare: () => { f.aircraft[2].p = X } }
}
const breach = (di: number) => {
  const g: any = WARN.byDay.find((x: any) => x.di === di)
  return ((g && g.warns) || []).find((w: any) => w.code === 'CREW_REST' && (w.who || []).includes(X))
}
const SAYS = () => `crew rest — not clear until ${hm24(clear())}`

describe('an SC MAIN seat with a typed in-time: said before the drop, in the placed warning\'s own words', () => {
  it('B 05:00, shift 13:00–19:00, a MAIN sibling seated', () => {
    lateMonday(); const sc = scWave(0, '13:00', '19:00', '05:00'); validate()
    expect(clear(), 'the fixture: clear before the shift starts, after the in-time').toBeLessThan(13 * 60)
    const q: any = restIfPlaced(X, sc.main)
    expect(q, 'the question answers for an SC seat').toBeTruthy()
    expect(q.dir).toBe('back')
    expect(q.earliest).toBe(clear())
    expect(slotBar(X, sc.main)).toBe(SAYS())
    sc.seatMain(); validate()
    const placed = breach(TUE)
    expect(placed, 'placing him raises the breach').toBeTruthy()
    expect(placed.msg).toContain(`→ clear ${hm24(clear())}. `)
    expect(q.msg, 'the same sentence before and after').toBe(placed.msg)
  })

  it('B 05:00 with the shift\'s start and end blank', () => {
    lateMonday(); const sc = scWave(0, '', '', '05:00'); validate()
    const q: any = restIfPlaced(X, sc.main)
    expect(q && q.dir).toBe('back')
    expect(q.earliest).toBe(clear())
    expect(slotBar(X, sc.main)).toBe(SAYS())
    sc.seatMain(); validate()
    expect(breach(TUE), 'placing him raises the breach').toBeTruthy()
    expect(q.msg).toBe(breach(TUE).msg)
    expect(q.msg).not.toMatch(/NaN|Infinity/)
  })

  it('forward: a shift ending late against his early report tomorrow', () => {
    add(WED, { label: 'ZW', night: false, intimes: [], traffic: [], formations: [line('ZW', '08:00', '09:30')] })
    const sc = scWave(1, '13:00', '23:30', ''); validate()
    expect(breach(WED), 'nothing wrong before he is placed').toBeFalsy()
    const q: any = restIfPlaced(X, sc.main)
    expect(q && q.dir, 'the question looks forward for an SC seat').toBe('fwd')
    expect(q.di).toBe(WED)
    expect(slotBar(X, sc.main)).toMatch(/^crew rest — breaks Wednesday: he must be gone by /)
    sc.seatMain(); validate()
    expect(breach(WED), 'placing him raises it on Wednesday').toBeTruthy()
    expect(q.msg).toBe(breach(WED).msg)
  })
})

/* CHANGED 19 Oct 26 ([STANDBY-FLIES], D1044, D1045): the control used to type B 05:00 — a B typed now flies the whole
   shift, SPARE included, so the standing-by spare is the one on a shift with NOTHING typed, the MAIN beside it breaching */
describe('THE NEGATIVE CONTROL — an SC SPARE standing by carries no crew rest and borrows none', () => {
  for (const [name, to, ld] of [['shift 07:00–13:00', '07:00', '13:00'], ['shift times blank', '', '']] as any[]) {
    it(`nothing typed, ${name}: the spare seat says nothing about crew rest, before or after`, () => {
      lateMonday(); const sc = scWave(0, to, ld, ''); validate()
      expect(restIfPlaced(X, sc.spare), 'the question itself').toBeNull()
      expect(slotBar(X, sc.spare), 'the crew list').not.toMatch(/crew rest/)
      sc.seatSpare(); validate()
      expect(breach(TUE), 'and nothing after he is placed').toBeFalsy()
    })
  }
  it('the same spare row on a shift with its B typed flies, and carries crew rest as the MAIN does (D1045)', () => {
    lateMonday(); const sc = scWave(0, '13:00', '19:00', '05:00'); validate()
    expect(restIfPlaced(X, sc.spare), 'the question itself').not.toBeNull()
    sc.seatSpare(); validate()
    expect(breach(TUE), 'a breach once he is placed').toBeTruthy()
  })
  it('a spare row ticked by hand on a shift with nothing typed flies, and carries crew rest (D1061)', () => {
    lateMonday(); const sc = scWave(0, '07:00', '13:00', ''); sc.f.aircraft[2].fly = true; validate()
    sc.seatSpare(); validate()
    expect(breach(TUE), 'a breach once he is placed').toBeTruthy()
  })
})

describe('the half left as it was', () => {
  it('no in-time typed, the shift starts after he is clear: nothing to say', () => {
    lateMonday(); const sc = scWave(0, '13:00', '19:00', ''); validate()
    expect(restIfPlaced(X, sc.main)).toBeNull()
    expect(slotBar(X, sc.main)).toBe('')
    sc.seatMain(); validate()
    expect(breach(TUE)).toBeFalsy()
  })

  it('no in-time typed, the shift starts before he is clear: the shift-start check still says it', () => {
    lateMonday(); const sc = scWave(0, '07:00', '13:00', ''); validate()
    expect(slotBar(X, sc.main)).toBe(SAYS())
    sc.seatMain(); validate()
    expect(breach(TUE)).toBeTruthy()
  })

  it('an in-time later than his clearance is no breach', () => {
    lateMonday(); const sc = scWave(0, '14:00', '19:00', '13:00'); validate()
    expect(restIfPlaced(X, sc.main)).toBeNull()
    expect(slotBar(X, sc.main)).toBe('')
  })

  it('an EMPTY SC formation, tomorrow\'s report: still not asked before the drop, filed as [REST-FIRST-CREW-HINT]', () => {
    add(WED, { label: 'ZW', night: false, intimes: [], traffic: [], formations: [line('ZW', '08:00', '09:30')] })
    const sc = scWave(1, '13:00', '23:30', '12:00', false); validate()
    expect(restIfPlaced(X, sc.main)).toBeNull()
    sc.seatMain(); validate()
    expect(breach(WED), 'the drop says it instead').toBeTruthy()
  })

  it('the seat he already holds asks nothing', () => {
    lateMonday(); const sc = scWave(0, '13:00', '19:00', '05:00'); sc.seatMain(); validate()
    expect(restIfPlaced(X, sc.main)).toBeNull()
  })
})

/* THE CREW LIST AND THE WARNING, ON THE SAME SEAT ([SC-PICKER-TYPED-B], 26 Dec 26): each case is asked before the drop and
   after it, with a man already on the line and with nobody. The nobody half was silent wherever a B or R earlier than START
   made the breach. */
describe('a standby line with an early B or R: the crew list says before the drop what the warning says after it', () => {
  /* he ends Monday at 00:30, clear 12:30 on Tuesday; or at 11:30, clear 23:30 on Monday itself */
  const earlyMonday = () => add(MON, { label: 'ZM', night: false, intimes: [], traffic: [], formations: [line('ZM', '08:30', '09:30')] })
  const put = (kind: string, o: any, sibling: boolean, row = 0) => {
    const w: any = makeStandalone(kind), f = w.formations[0]
    Object.assign(f, o); if (sibling) f.aircraft[1].w = SIB
    const gi = add(TUE, w)
    return { f, key: `${TUE}.${gi}.0.${row}.p`, seat: () => { f.aircraft[row].p = X; validate() } }
  }
  const DAY = { to: '13:00', ld: '19:00', br: '', rl: '' }
  const CASES: [string, any, string, () => void][] = [
    ['B 05:00', { ...DAY, br: '05:00' }, 'in-time 05:00', lateMonday],
    ['R 05:00', { ...DAY, rl: '05:00' }, 'rally 05:00', lateMonday],
    ['B 05:00 and R 06:00', { ...DAY, br: '05:00', rl: '06:00' }, 'in-time 05:00', lateMonday],
    ['B 12:45 and R 06:00', { ...DAY, br: '12:45', rl: '06:00' }, 'rally 06:00', lateMonday],
    ['19:00–07:00, over midnight, B 12:00', { ...DAY, to: '19:00', ld: '07:00', br: '12:00' }, 'in-time 12:00', lateMonday],
    ['no START or END, B 05:00', { ...DAY, to: '', ld: '', br: '05:00' }, 'in-time 05:00', lateMonday],
    ['START 01:00, B 22:00 the evening before', { ...DAY, to: '01:00', ld: '07:00', br: '22:00' }, 'in-time 22:00 (previous day)', earlyMonday],
    ['START 01:00, R 22:00 the evening before', { ...DAY, to: '01:00', ld: '07:00', rl: '22:00' }, 'rally 22:00 (previous day)', earlyMonday],
  ]
  for (const [kind, row] of [['sc', 0], ['sc', 2], ['avalon', 0], ['avalon', 2], ['bb', 0]] as [string, number][])
    for (const sibling of [true, false])
      it(`${kind.toUpperCase()} ${row ? 'SPARE' : 'MAIN'}, ${sibling ? 'a man already on it' : 'nobody on it'}`, () => {
        const start = JSON.stringify([DAYS, INPUTS])
        for (const [name, o, words, monday] of CASES) {
          const [d, i] = JSON.parse(start)
          DAYS.splice(0, DAYS.length, ...d); INPUTS.splice(0, INPUTS.length, ...i)
          monday(); const sc = put(kind, o, sibling, row); validate()
          const q: any = restIfPlaced(X, sc.key), said = slotBar(X, sc.key)
          expect(q && q.dir, name).toBe('back')
          expect(said, name).toBe(monday === lateMonday ? SAYS() : 'crew rest — not clear until 23:30 (previous day)')
          expect(breach(TUE), `${name}: asking writes nothing`).toBeFalsy()
          sc.seat()
          expect(breach(TUE)?.msg, name).toContain(words)
          expect(q.msg, `${name}: the same sentence before and after`).toBe(breach(TUE).msg)
        }
      })
  for (const [name, o] of [
    ['B 12:30, the minute he is clear', { ...DAY, br: '12:30' }],
    ['B later than START', { ...DAY, br: '14:00' }],
    ['nothing typed', DAY],
    ['a B that is no time', { ...DAY, br: 'TBD' }],
    ['a cancelled line', { ...DAY, br: '05:00', cx: 'wx' }],
  ] as [string, any][]) for (const kind of ['sc', 'avalon', 'bb']) it(`${kind.toUpperCase()}, nobody on it, ${name}: neither says anything`, () => {
    lateMonday(); const sc = put(kind, o, false); validate()
    expect(slotBar(X, sc.key)).toBe('')
    sc.seat()
    expect(breach(TUE)).toBeFalsy()
  })
  it('nobody on it, dragged there from the very seat that ended Monday late: he leaves it, so neither says anything', () => {
    const gi = lateMonday(), sc = put('sc', { ...DAY, br: '05:00' }, false); validate()
    const from = `${MON}.${gi}.0.0.p`
    expect(slotBar(X, sc.key), 'taken from the crew list, he is short').toBe(SAYS())
    expect(slotBar(X, sc.key, undefined, from)).toBe('')
    ;(DAYS[MON] as any).waves[gi].formations[0].aircraft[0].p = ''; sc.seat()
    expect(breach(TUE)).toBeFalsy()
  })
  it('the only man on it, asked about its other seat: nothing new, his own warning already says it', () => {
    lateMonday(); const sc = put('sc', { ...DAY, br: '05:00' }, false); sc.seat()
    expect(breach(TUE)).toBeTruthy()
    expect(restIfPlaced(X, sc.key.replace('.0.p', '.1.p'))).toBeNull()
  })
})
