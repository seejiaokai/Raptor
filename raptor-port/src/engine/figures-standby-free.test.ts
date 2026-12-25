/* THE DAY'S FIGURES READ A MAN ONLY STANDING BY AS FREE (owner D2858, 26 Nov 26 — "the day's figures read a man only
   standing by as free, the Leave War unchanged"; [ROUND3-SMALL-BUILDS] (9)). The figures are three readings of one count:
   the day panel's "Aircrew tasked" (dayTasked) and "Free all day", and the strip's "Available crew" / "Available all day"
   (both availByWave). A man whose only row is an AVALON or BB line that does not fly, or that standby's desk, was tasked
   in all three, while the crew list beside them drew him free (D1120).
   His standby HOURS block nothing either (D2065 — he "can be planned for other thing"): without that, a man standing by
   who also had half a day's leave fell out of every figure, neither tasked nor free (both blind reads of the plan).
   Unchanged and held here: a standby row that flies, and its desk (D1997); a cancelled row; an SC MAIN and an SC desk
   (D1120 (2)); a timed course under Unavailable; and dayEngaged(d) / personBusy(d, id) asked without the new argument,
   which is what the Leave War asks for its ALL AVAIL crowd (availableFor), until [ALL-AVAIL-STANDBY] is built (D2614).
   Each case is a made-up Tuesday, most with two flying waves, so the lists are asserted whole: `ALL` is who an empty
   Tuesday counts free. A standby wave with hours is a band of its own on the strip, as built. */
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { DAYS } from './data'
import { INPUTS } from './inputs'
import { SCHED } from './publish'
import { validate } from './validate'
import { availByWave, dayEngaged, dayOff, dayTasked, personBusy } from './avail'
import { makeStandalone } from './waves'
import { blockFromTpl } from './dutytpl'
import { dayOilSpans } from './oil'
import { availableFor } from '../leavewar/sync'
import { initStore as lwInitStore, setPeople } from '../leavewar/state/store'
import { memoryBackend } from '../leavewar/state/storage'
import { projectPeople } from '../leavewar/state/raptorRoster'

const saved = { d: JSON.stringify(DAYS), i: JSON.stringify(INPUTS), book: JSON.stringify(SCHED) }
const TUE = 1
const day = () => DAYS[TUE] as any
let ALL: string[] = []

const flying = (label: string, to: string, ld: string, p: string, intimes: string[] = []) =>
  ({ label, intimes, formations: [{ cs: 'VL', msn: 'BFM', to, ld, br: '', rl: '', aircraft: [{ p, w: '', rmks: '', opts: {} }] }] })
/* the morning wave is stiff's, the afternoon wave pump's: each is offered in every band his own sortie leaves clear. The
   afternoon wave reports at 12:00, so its band starts where a morning's leave (04:00–12:00) ends */
const twoWaves = () => { day().waves.push(flying('AM', '09:00', '10:00', 'stiff'), flying('PM', '13:30', '14:30', 'pump', ['12:00 IN TIME'])) }
/* a standby wave with `id` in the front seat of its first line; hours typed over the shift's own when given */
const standby = (kind: string, id: string, hours?: [string, string]) => {
  const w: any = makeStandalone(kind)
  w.formations[0].aircraft[0].p = id
  if (hours) { w.formations[0].to = hours[0]; w.formations[0].ld = hours[1] }
  day().waves.push(w)
  return w
}
/* an SC wave with `id` on its PM shift, 13:00–19:00: line 0 is a MAIN, line 2 a SPARE */
const scPm = (id: string, line: number) => {
  const w: any = makeStandalone('sc')
  w.formations[1].aircraft[line].p = id
  day().waves.push(w)
}
const desk = (kind: string, id: string, more: string[] = []) => {
  const dw: any = { ...blockFromTpl(kind), rows: [{ role: 'SXO', id, more, str: '19:00', end: '07:00' }] }
  day().dutywaves.push(dw)
  return dw
}
const input = (person: string, type: string, extra: any) =>
  INPUTS.push({ iid: `fsf-${type}-${person}`, person, date: 'Jul 14', type, remarks: '', mod: '', ...extra } as any)
const amLeave = (id: string) => input(id, 'LL', { allday: false, s: 240, e: 720, half: 'am' })
const morningSim = (id: string) => day().sims.amt.push({ label: 'EP-4N', p: id, w: '', str: '09:00', end: '11:00' })

/* the figures, whole: who is tasked, who is free all day, and each band's label and own names, in the strip's order — a
   list, because two waves may carry one label */
const figures = () => {
  validate()
  const a = availByWave(day())
  return {
    tasked: [...dayTasked(day())].sort(),
    allDay: [...a.anyWave].sort(),
    waves: a.wins.map((w: any, i: number) => [w.label, [...a.byWave[i]].sort()] as [string, string[]]),
  }
}
/* the names of the one band with this label */
const band = (f: ReturnType<typeof figures>, label: string) => {
  const hit = f.waves.filter(([l]: [string, string[]]) => l === label)
  expect(hit, `one band labelled ${label}`).toHaveLength(1)
  return hit[0]![1]
}
const allBut = (...ids: string[]) => ALL.filter(id => !ids.includes(id))

beforeEach(() => {
  DAYS.forEach((d: any) => Object.assign(d, { waves: [], sims: { amt: [], oft: [] }, ground: [], allhands: [], dutywaves: [] }))
  INPUTS.splice(0); Object.assign(SCHED, { orig: {}, cur: {}, als: [], pending: {}, changes: {}, dayOK: {}, sign: {} })
  validate()
  ALL = [...availByWave(day()).anyWave].sort()
  for (const id of ['stiff', 'pump', 'split', 'bane', 'bullet', 'stuff']) expect(ALL, `${id} is aircrew, free on an empty Tuesday`).toContain(id)
})
afterEach(() => {
  DAYS.splice(0, DAYS.length, ...JSON.parse(saved.d)); INPUTS.splice(0, INPUTS.length, ...JSON.parse(saved.i))
  Object.keys(SCHED).forEach(k => delete SCHED[k]); Object.assign(SCHED, JSON.parse(saved.book))
})

describe('D2858 — a man only standing by is free in the day\'s figures', () => {
  it('D2858: on an AVALON line he is not tasked, and free all day', () => {
    twoWaves(); standby('avalon', 'split')
    expect(figures()).toEqual({ tasked: ['pump', 'stiff'], allDay: allBut('pump', 'stiff'),
      waves: [['AM', ['pump']], ['PM', ['stiff']], ['AVALON', ['pump', 'stiff']]] })
  })
  it('D2858: on a BB line with its hours typed he is not tasked, and free all day', () => {
    twoWaves(); standby('bb', 'split', ['18:00', '23:00'])
    expect(figures()).toEqual({ tasked: ['pump', 'stiff'], allDay: allBut('pump', 'stiff'),
      waves: [['AM', ['pump']], ['PM', ['stiff']], ['BB', ['pump', 'stiff']]] })
  })
  it('D2858: on a BB line with no hours typed he is not tasked, and free all day', () => {
    twoWaves(); standby('bb', 'split')
    expect(figures()).toEqual({ tasked: ['pump', 'stiff'], allDay: allBut('pump', 'stiff'), waves: [['AM', ['pump']], ['PM', ['stiff']]] })
  })
  it('D2858: on the AVALON desk, the extra men dropped on its row with him, none is tasked and all are free all day', () => {
    twoWaves(); standby('avalon', ''); desk('avalon', 'split', ['bane', 'bullet'])
    expect(figures()).toEqual({ tasked: ['pump', 'stiff'], allDay: allBut('pump', 'stiff'),
      waves: [['AM', ['pump']], ['PM', ['stiff']], ['AVALON', ['pump', 'stiff']]] })
  })
  it('D2858: beside a row ticked Flies he still only stands by; the man on the ticked row is tasked', () => {
    twoWaves()
    const w = standby('avalon', 'split'); w.formations[0].aircraft[1].p = 'bane'; w.formations[0].aircraft[1].fly = true
    const f = figures()
    expect(f.tasked).toEqual(['bane', 'pump', 'stiff'])
    expect(f.allDay).toEqual(allBut('bane', 'pump', 'stiff'))
  })
})

describe('D2858 — standing by with the morning on leave: offered in every wave clear of the leave (D2065: his standby hours block nothing)', () => {
  it('D2858: an AVALON line', () => {
    twoWaves(); standby('avalon', 'split'); amLeave('split')
    expect(figures()).toEqual({ tasked: ['pump', 'stiff'], allDay: allBut('pump', 'stiff', 'split'),
      waves: [['AM', ['pump']], ['PM', ['split', 'stiff']], ['AVALON', ['pump', 'split', 'stiff']]] })
  })
  it('D2858: a BB line standing by across the afternoon', () => {
    twoWaves(); standby('bb', 'split', ['14:00', '19:00']); amLeave('split')
    expect(figures()).toEqual({ tasked: ['pump', 'stiff'], allDay: allBut('pump', 'stiff', 'split'),
      waves: [['AM', ['pump']], ['PM', ['split', 'stiff']], ['BB', ['split', 'stiff']]] })
  })
  it('D2858: two BB lines, 14:00–16:00 and 18:00–20:00, a man on each: both offered in both BB bands', () => {
    twoWaves(); standby('bb', 'split', ['14:00', '16:00']); standby('bb', 'bane', ['18:00', '20:00']); amLeave('split'); amLeave('bane')
    expect(figures()).toEqual({ tasked: ['pump', 'stiff'], allDay: allBut('pump', 'stiff', 'split', 'bane'),
      waves: [['AM', ['pump']], ['PM', ['bane', 'split', 'stiff']], ['BB', ['bane', 'split', 'stiff']], ['BB', ['bane', 'pump', 'split', 'stiff']]] })
  })
  it('D2858: a BB line with no hours typed', () => {
    twoWaves(); standby('bb', 'split'); amLeave('split')
    expect(figures()).toEqual({ tasked: ['pump', 'stiff'], allDay: allBut('pump', 'stiff', 'split'),
      waves: [['AM', ['pump']], ['PM', ['split', 'stiff']]] })
  })
  it('D2858: the AVALON desk, an extra man on its row on leave too', () => {
    twoWaves(); standby('avalon', ''); desk('avalon', 'split', ['bane']); amLeave('split'); amLeave('bane')
    expect(figures()).toEqual({ tasked: ['pump', 'stiff'], allDay: allBut('pump', 'stiff', 'split', 'bane'),
      waves: [['AM', ['pump']], ['PM', ['bane', 'split', 'stiff']], ['AVALON', ['bane', 'pump', 'split', 'stiff']]] })
  })
  it('D2858: an SC SPARE, who fell out of every figure before', () => {
    twoWaves(); scPm('split', 2); amLeave('split')
    const f = figures()
    expect(f.tasked).toEqual(['pump', 'stiff'])
    expect(f.allDay).toEqual(allBut('pump', 'stiff', 'split'))
    expect(band(f, 'AM')).not.toContain('split')
    expect(band(f, 'PM'), 'the afternoon wave is clear of his leave').toEqual(['split', 'stiff'])
  })
})

describe('D2858 — standing by beside something else that day', () => {
  it('D2858, D2065: a morning sim and an afternoon BB — tasked by the sim, and offered in the afternoon wave', () => {
    twoWaves(); standby('bb', 'split', ['14:00', '19:00']); morningSim('split')
    expect(figures()).toEqual({ tasked: ['pump', 'split', 'stiff'], allDay: allBut('pump', 'split', 'stiff'),
      waves: [['AM', ['pump']], ['PM', ['split', 'stiff']], ['BB', ['split', 'stiff']]] })
  })
  it('D2858: on leave all day he is off, in no list, and not tasked', () => {
    twoWaves(); standby('avalon', 'split'); input('split', 'LL', { allday: true })
    const f = figures()
    expect(dayOff(day()).has('split')).toBe(true)
    expect(f).toEqual({ tasked: ['pump', 'stiff'], allDay: allBut('pump', 'stiff', 'split'),
      waves: [['AM', ['pump']], ['PM', ['stiff']], ['AVALON', ['pump', 'stiff']]] })
  })
  it('D2858: on a day with no waves he is free all day', () => {
    standby('bb', 'split'); desk('avalon', 'bane')
    expect(figures()).toEqual({ tasked: [], allDay: ALL, waves: [] })
  })
  it('D2858: on a day with no waves, the morning on leave, he is free all day as any man with that leave is', () => {
    standby('bb', 'split'); desk('avalon', 'bane'); ['split', 'bane', 'stuff'].forEach(amLeave)   // stuff stands by for nothing
    expect(figures()).toEqual({ tasked: [], allDay: ALL, waves: [] })
  })
  it('D2858: personBusy asked with standbyFree leaves out his standby hours, the line\'s and the desk\'s, and nothing else', () => {
    standby('avalon', 'split'); desk('avalon', 'split'); morningSim('split')
    expect((personBusy as any)(day(), 'split', true)).toEqual([[540, 660]])
  })
})

describe('D2858 — what it does not change', () => {
  for (const [how, set, from] of [
    ['its B typed', (f: any) => { f.br = '18:00' }, 1080],
    ['its R typed', (f: any) => { f.rl = '18:30' }, 1110],
    ['its row ticked Flies', (f: any) => { f.aircraft[0].fly = true }, 1140],
  ] as const) it(`a standby row that flies (${how}) is a flight, and its desk a duty: both tasked, their hours busy, his from the B or R typed (D1120, D1997, D1045)`, () => {
    twoWaves(); set(standby('avalon', 'split', ['19:00', '23:00']).formations[0]); desk('avalon', 'bane')
    const f = figures()
    expect(f.tasked).toEqual(['bane', 'pump', 'split', 'stiff'])
    expect(f.allDay).toEqual(allBut('bane', 'pump', 'split', 'stiff'))
    expect(band(f, 'AM'), 'free of both in the morning').toEqual(['bane', 'pump', 'split'])
    expect(band(f, 'AVALON'), 'and held through their own band').toEqual(['pump', 'stiff'])
    expect((personBusy as any)(day(), 'split', true), 'from its B or R; a row only ticked, from START').toEqual([[from, 1380]])
    expect((personBusy as any)(day(), 'bane', true)).toEqual([[1140, 1860]])
  })
  it('a cancelled standby row, a cancelled shift and a cancelled desk row task nobody', () => {
    twoWaves()
    standby('avalon', 'split').formations[0].aircraft[0].cx = 'wx'
    standby('bb', 'bane', ['14:00', '19:00']).formations[0].cx = 'wx'
    desk('avalon', 'bullet').rows[0].cx = 'wx'
    const f = figures()
    expect(f.tasked).toEqual(['pump', 'stiff'])
    expect(f.allDay).toEqual(allBut('pump', 'stiff'))
  })
  it('a cancelled row on a desk whose wave flies tasks nobody, while the row beside it does (D1997)', () => {
    twoWaves(); standby('avalon', 'split').formations[0].rl = '18:30'
    desk('avalon', 'bullet', ['stuff']).rows[0].cx = 'wx'
    day().dutywaves[0].rows.push({ role: 'OPS O', id: 'bane', str: '19:00', end: '07:00' })
    const f = figures()
    expect(f.tasked).toEqual(['bane', 'pump', 'split', 'stiff'])
    expect(f.allDay).toEqual(allBut('bane', 'pump', 'split', 'stiff'))
    for (const id of ['bullet', 'stuff']) expect((personBusy as any)(day(), id, true), id).toEqual([])
    expect((personBusy as any)(day(), 'bane', true), 'the row that stands').toEqual([[1140, 1860]])
  })
  it('an SC MAIN and an SC desk are tasked, their hours busy (D1120 (2))', () => {
    twoWaves(); scPm('split', 0)
    day().dutywaves.push({ ...blockFromTpl('sc'), rows: [{ role: 'SXO PM', id: 'bane', str: '13:00', end: '19:00' }] })
    const f = figures()
    expect(f.tasked).toEqual(['bane', 'pump', 'split', 'stiff'])
    expect(f.allDay).toEqual(allBut('bane', 'pump', 'split', 'stiff'))
    expect(band(f, 'PM'), 'neither is offered in the afternoon').toEqual(['stiff'])
  })
  it('an SC SPARE with nothing else is free all day, as before', () => {
    twoWaves(); scPm('split', 2)
    const f = figures()
    expect(f.tasked).toEqual(['pump', 'stiff'])
    expect(f.allDay).toEqual(allBut('pump', 'stiff'))
  })
  it('a timed course under Unavailable is a task, standing by or not (D1372)', () => {
    twoWaves(); standby('bb', 'split')
    for (const id of ['split', 'bane']) input(id, 'CSE', { acc: 'u', allday: false, s: 360, e: 1080 })
    expect(figures()).toEqual({ tasked: ['bane', 'pump', 'split', 'stiff'], allDay: allBut('bane', 'pump', 'split', 'stiff'),
      waves: [['AM', ['pump']], ['PM', ['stiff']]] })
  })
  it('the Leave War\'s two questions, dayEngaged(d) and personBusy(d, id), still read a standby line and its desk as tasked and busy', () => {
    standby('avalon', 'split'); standby('bb', 'bane', ['14:00', '19:00']); desk('avalon', 'bullet', ['stuff'])
    expect([...dayEngaged(day())].sort()).toEqual(['bane', 'bullet', 'split', 'stuff'])
    expect(personBusy(day(), 'split')).toEqual([[1140, 1860]])
    expect(personBusy(day(), 'bane')).toEqual([[840, 1140]])
    expect(personBusy(day(), 'bullet')).toEqual([[1140, 1860]])
    expect(personBusy(day(), 'stuff')).toEqual([[1140, 1860]])
  })
  it('an SC SPARE, not asked for standbyFree: dayEngaged(d) never holds him, personBusy(d, id) still gives his hours', () => {
    scPm('split', 2); scPm('bane', 0)
    expect([...dayEngaged(day())], 'the MAIN alone').toEqual(['bane'])
    expect(personBusy(day(), 'split')).toEqual([[780, 1140]])
  })
})

/* [STANDBY-FLIES-STRIP-START] (26 Dec 26; the agent's reading, READING D1045 — "When time like brief and rally is typed it's
   treated like a jet that's flying"): a standby man whose line flies was offered in the wave he is briefing through, for
   the strip held him from START alone. */
describe('D1045 — a standby line that flies holds its man, on the strip, from the earliest of its R, B and START to its END', () => {
  /* the case walked: a first wave from 07:00, and a second in at 13:45 whose jets fly 16:45–18:10 */
  const theDay = () => { day().waves.push(flying('1st wave', '10:00', '11:00', 'stiff'), flying('2nd wave', '16:45', '18:10', 'pump', ['13:45 IN TIME'])) }
  const line = (kind: string, id: string, hours: [string, string] | undefined, o: any) => {
    const f = standby(kind, id, hours).formations[0]; Object.assign(f, o); return f
  }
  /* the bands he is offered in */
  const at = (id = 'split') => figures().waves.filter(([, who]: [string, string[]]) => who.includes(id)).map(([l]: [string, string[]]) => l)
  const busy = (id = 'split') => personBusy(day(), id, true)

  it('AVALON 19:00–07:00: with B 15:00, with R 15:00, or with the two, he leaves the 2nd wave (13:45–19:00) and stays in the 1st', () => {
    theDay(); const f = line('avalon', 'split', undefined, {})
    const bands = () => availByWave(day()).wins.map((w: any) => [w.label, w.s, w.e])
    const asDrawn = [['1st wave', 0, 825], ['2nd wave', 825, 1140], ['AVALON', 1140, 1440]]
    expect(bands()).toEqual(asDrawn)
    for (const o of [{ br: '15:00', rl: '' }, { br: '', rl: '15:00' }, { br: '17:00', rl: '15:00' }, { br: '15:00', rl: '17:00' }]) {
      Object.assign(f, o)
      expect(at(), JSON.stringify(o)).toEqual(['1st wave'])
      expect(busy(), JSON.stringify(o)).toEqual([[900, 1860]])
      expect(bands(), 'the bands themselves stay as drawn').toEqual(asDrawn)
    }
  })
  it('a row only ticked, nothing typed, is held from START: still offered in the 2nd wave', () => {
    theDay(); line('avalon', 'split', undefined, {}).aircraft[0].fly = true
    expect(at()).toEqual(['1st wave', '2nd wave'])
    expect(busy()).toEqual([[1140, 1860]])
  })
  it('its SPARE rows and its rear seats too; a B that is no time is nothing typed', () => {
    theDay(); const f = line('avalon', '', undefined, { br: '15:00' })
    f.aircraft[2].p = 'split'; f.aircraft[1].w = 'bane'
    expect([at('split'), at('bane')]).toEqual([['1st wave'], ['1st wave']])
    f.br = 'TBD'
    expect(busy(), 'he only stands by again').toEqual([])
  })
  it('BB, and an SC MAIN and SPARE: the same', () => {
    theDay(); line('bb', 'split', ['19:30', '23:00'], { rl: '16:00' })
    expect(busy()).toEqual([[960, 1380]])
    expect(at()).toEqual(['1st wave'])
    const w: any = makeStandalone('sc'); w.formations[1].br = '11:00'
    w.formations[1].aircraft[0].p = 'bane'; w.formations[1].aircraft[2].p = 'stuff'; day().waves.push(w)
    for (const id of ['bane', 'stuff']) expect(busy(id), id).toEqual([[660, 1140]])
  })
  it('a B or R later than START never shortens it; a B of the evening before (START 01:00) reaches back over midnight', () => {
    line('avalon', 'split', undefined, { br: '20:00', rl: '21:00' })
    expect(busy()).toEqual([[1140, 1860]])
    line('bb', 'bane', ['01:00', '05:00'], { br: '22:00' })
    expect(busy('bane')).toEqual([[-120, 300]])
  })
  it('a cancelled line or row is not work, whatever is typed on it (D1045, D1046)', () => {
    theDay(); const f = line('avalon', 'split', undefined, { br: '15:00' })
    f.aircraft[0].cx = 'wx'
    expect(busy()).toEqual([])
    expect(figures().allDay).toContain('split')
    delete f.aircraft[0].cx; f.cx = 'wx'
    expect(busy()).toEqual([])
    expect(figures().allDay).toContain('split')
  })
  it('its desk keeps the hours of its own row (D1997)', () => {
    line('avalon', 'split', undefined, { br: '15:00' }); desk('avalon', 'bane')
    expect(busy('bane')).toEqual([[1140, 1860]])
  })
})

/* the real reader of those two questions. D2614 will count a man in his standby hours: the checks inside those
   hours change with it, the ones outside them do not. Until it is built ([ALL-AVAIL-STANDBY]) this is what a published day's
   ALL AVAIL, and its OIL, is worked out from */
describe('the ALL AVAIL crowd is not changed by D2858 (leavewar/sync.ts availableFor)', () => {
  beforeEach(() => { lwInitStore(memoryBackend()); setPeople(projectPeople()) })
  const crowd = (s: number, e: number) => availableFor('2026-07-14', [s * 60, e * 60], day())
  it('a man standing by is left out of an item in his standby hours, and in the crowd of one outside them: AVALON, BB, the desk and an SC SPARE', () => {
    standby('avalon', 'split'); standby('bb', 'bane', ['19:00', '23:00']); desk('avalon', 'stuff'); scPm('pump', 2)
    const inHours = crowd(20, 21), outside = crowd(10, 11), afternoon = crowd(14, 15)
    for (const id of ['split', 'bane', 'stuff']) {
      expect(inHours, `${id}, 20:00–21:00`).not.toContain(id)
      expect(outside, `${id}, 10:00–11:00`).toContain(id)
    }
    expect(afternoon, 'the SPARE, 14:00–15:00').not.toContain('pump')
    expect(outside, 'the SPARE, 10:00–11:00').toContain('pump')
    expect(inHours, 'a man with nothing on').toContain('stiff')
  })
  it('a standby line that flies, its B or R typed: the crowd still holds him from START, and his OIL is as it was', () => {
    const f = standby('avalon', 'split').formations[0]
    const inCrowd = () => [[13, 14], [15, 16], [18, 19], [20, 21]].map(([s, e]) => crowd(s!, e!).includes('split'))
    for (const o of [{ br: '', rl: '' }, { br: '15:00', rl: '' }, { br: '', rl: '15:00' }, { br: '17:00', rl: '15:00' }]) {
      Object.assign(f, o)
      expect(personBusy(day(), 'split'), JSON.stringify(o)).toEqual([[1140, 1860]])
      expect(inCrowd(), JSON.stringify(o)).toEqual([true, true, true, false])
      expect(dayOilSpans(day()).split, JSON.stringify(o)).toEqual([[o.br || o.rl ? 900 : 1140, 1860]])
    }
  })
  it('a SANS man standing by on an AVALON line is on our programme, so he counts outside those hours; with nothing on he does not', () => {
    expect(crowd(10, 11), 'nothing on').not.toContain('krait')
    standby('avalon', 'krait')
    expect(crowd(10, 11), 'on AVALON from 19:00').toContain('krait')
    expect(crowd(20, 21)).not.toContain('krait')
  })
})
