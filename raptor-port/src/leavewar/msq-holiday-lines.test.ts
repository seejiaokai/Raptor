// @vitest-environment jsdom
/* Chat 515: every open day of a holiday is on exactly ONE of its reader's bell lines (D783: "one bell line a holiday, counting only what is
   left"; D780: never silent). One unanswered duty a day, so a line's count is the days it holds. The sequences of the two design reads,
   rows 19 and 19+, and what each leaves of a weekend. */
import { beforeEach, describe, expect, it } from 'vitest'
import { ACCT, PID, on, signInAs, useMsqWorld } from '../test-support/msq-world'
import { INPUTS } from '../engine/inputs'
import { commitInput, draftOf } from '../ui/inputedit'
import { setOilList } from '../ui/pops'
import { saveAccess } from '../state/accounts'
import { NOTICES, holidayLineAny, holidayLineOn, noticeLeft, noticeLive, noticeSpan, noticeWords } from '../state/notices'
import { holidaysIn, oilOpenOn, swapWarWorld } from './sync'
import { holidayAdd, holidayChange, holidayRemove, holidaysImport, setDayEvent, setDayEventRange, setRole } from './state/store'

useMsqWorld()
const MON = '2026-07-20', TUE = '2026-07-21', WED = '2026-07-22', THU = '2026-07-23', FRI = '2026-07-24'
const SAT = '2026-07-25', SUN = '2026-07-26', MON2 = '2026-07-27', TUE2 = '2026-07-28'
let clock = 9
const ok = (r: { ok: boolean }) => { expect(r.ok, JSON.stringify(r)).toBe(true); setOilList(null); on(15, ++clock) }
const ph = (name: string, from: string, to = from) => ({ kind: 'ph' as const, name, from, to })
const at = (iso: string) => holidaysIn('2026').find(h => h.kind === 'ph' && h.from <= iso && iso <= h.to)! as any
const add = (n: string, a: string, b = a) => ok(holidayAdd(ph(n, a, b)))
const change = (iso: string, n: string, a: string, b = a) => ok(holidayChange(at(iso), ph(n, a, b)))
const duty = (iso: string, person: string = PID.saber) =>
  expect(commitInput(null, draftOf({ person, type: 'Duty', title: iso, date: `Jul ${+iso.slice(8)}`, yr: 2026, allday: true, remarks: '' }), [person]), iso).toBe(true)
beforeEach(() => {
  clock = 9; signInAs('saber'); INPUTS.length = NOTICES.length = 0; setOilList(null)
  for (const d of [MON, TUE, WED, THU, FRI]) duty(d)
})
const lines = (pid: string = PID.saber) => NOTICES.filter(n => n.to === pid && noticeLive(n) && noticeSpan(n))
const seen = (to = FRI) => {
  const live = lines().map(n => ({ s: noticeSpan(n)!, left: noticeLeft(n) }))
  const open = oilOpenOn(MON, to, 'u142').length
  return { open, counted: live.reduce((a, x) => a + x.left, 0), lines: live.map(x => `${x.s.name || '-'} ${x.s.a.slice(8)}-${x.s.b.slice(8)} (${x.left})`).sort() }
}
const SEQ: Record<string, [() => void, string[]]> = {
  'row 19: shortened, the dropped day made another holiday': [() => { add('A', THU, FRI); change(THU, 'A', FRI); add('B', THU) }, ['A 24-24 (1)', 'B 23-23 (1)']],
  'row 19+: a long one deleted, its two ends made separate holidays': [() => { add('A', TUE, THU); ok(holidayRemove(at(TUE))); add('B', TUE); add('C', THU) }, ['B 21-21 (1)', 'C 23-23 (1)']],
  'Opus 1: shortened, dropped day renamed, the rest renamed': [() => { add('Long', THU, FRI); change(THU, 'Long', FRI); add('Eve', THU); change(FRI, 'NDP', FRI) }, ['Eve 23-23 (1)', 'NDP 24-24 (1)']],
  'Opus 2: nameless, shortened, its far end made nameless again': [() => { add('', TUE, THU); change(TUE, '', TUE); add('', THU) }, ['- 21-21 (1)', '- 23-23 (1)']],
  'Opus 3: a day taken off and made again under the same name': [() => { add('Long', THU, FRI); change(THU, 'Long', FRI); add('Long', THU); change(FRI, 'Other', FRI) }, []],
  'Astra 1: two different holidays imported side by side': [() => { ok(holidaysImport([ph('A', THU), ph('B', FRI)]) as any) }, ['A 23-24 (2)']],
  'Astra 2: shortened, the same name again past a working day': [() => { add('A', MON, WED); change(MON, 'A', MON); add('A', WED) }, ['A 20-20 (1)', 'A 22-22 (1)']],
  'Astra 3: shortened and renamed, another holiday on the freed day': [() => { add('A', MON, TUE); change(MON, 'B', TUE); add('C', MON) }, ['B 21-21 (1)', 'C 20-20 (1)']],
}
describe('each open day is counted on one line', () => {
  for (const [name, [run, want]] of Object.entries(SEQ)) it(name, () => {
    run()
    const s = seen()
    expect(s.counted, JSON.stringify(s)).toBe(s.open)
    if (want.length) expect(s.lines).toEqual(want)
  })
  it('two unnamed holidays side by side are ONE holiday in the war’s list: one line of both days, said "Public holiday"', () => {
    add('', THU); add('', FRI)
    expect(seen().lines).toEqual(['- 23-24 (2)'])
    expect(lines().map(n => noticeWords(n).name)).toEqual(['Public holiday'])
  })
  it('two unnamed holidays with a named one made between them: a line each', () => {
    add('', TUE); add('', THU); add('Mid', WED)
    expect(seen().lines).toEqual(['- 21-21 (1)', '- 23-23 (1)', 'Mid 22-22 (1)'])
    expect(lines().map(n => noticeWords(n).name)).toEqual(['Public holiday', 'Public holiday', 'Mid'])
  })
  it('an unnamed one shortened, its far end and its middle made again: every date is on exactly one line', () => {
    add('', TUE, THU); change(TUE, '', TUE); add('', THU); add('Mid', WED)
    const s = seen()
    expect(s.counted, JSON.stringify(s)).toBe(s.open)
    /* the days a line covers, not its first and last alone, say which line a date is on */
    for (const d of [TUE, WED, THU]) expect(lines().filter(n => noticeSpan(n)!.days.includes(d)), d).toHaveLength(1)
    expect(holidayLineOn(PID.saber, WED)).toBe(lines().find(n => noticeSpan(n)!.name === 'Mid'))
  })
  it('its middle day made another holiday: the old line keeps its two ends, counts them alone, and does not answer for the middle', () => {
    /* (typed on the Event row, a day at a time, so one day of it can be cleared; a second duty tells the middle's count apart) */
    ok({ ok: setDayEventRange(TUE, THU, 0, 'A', 'off') })
    ok({ ok: setDayEvent(WED, 0, '') })
    add('X', WED)
    duty(WED, PID.hunter)
    expect(seen().lines).toEqual(['A 21-23 (2)', 'X 22-22 (2)'])
    const [old, mid] = ['A', 'X'].map(name => lines().find(n => noticeSpan(n)!.name === name)!)
    expect(noticeSpan(old!)!.days).toEqual([TUE, THU])
    expect([TUE, WED, THU].map(d => holidayLineOn(PID.saber, d))).toEqual([old, mid, old])
  })
})
describe('a weekend inside a holiday is on a line as long as the holiday’s old line holds it (correction 18)', () => {
  beforeEach(() => { for (const d of [SAT, SUN, MON2, TUE2]) duty(d) })
  const holds = (iso: string) => lines().filter(n => noticeSpan(n)!.days.includes(iso)).map(n => noticeSpan(n)!.name)
  it('Friday to Monday, shortened to Friday, the Monday made another: Saturday and Sunday stay on the first', () => {
    add('A', FRI, MON2); expect(seen(TUE2).lines).toEqual(['A 24-27 (4)'])
    change(FRI, 'A', FRI); add('B', MON2)
    expect(seen(TUE2).lines).toEqual(['A 24-26 (3)', 'B 27-27 (1)'])
    expect([SAT, SUN].map(holds)).toEqual([['A'], ['A']])
    expect(holidayLineAny(SAT, 'u142')).toBe(true)
  })
  it('shortened to Monday, the Friday made another: the old line starts on the Saturday and keeps the holiday’s name', () => {
    add('A', FRI, MON2); change(FRI, 'A', MON2); add('B', FRI)
    expect(seen(TUE2).lines).toEqual(['A 25-27 (3)', 'B 24-24 (1)'])
  })
  it('shortened to Friday, Saturday to Monday made another: the new line starts on its Monday, so the weekend stays on the old one', () => {
    add('A', FRI, MON2); change(FRI, 'A', FRI); add('B', SAT, MON2)
    expect([SAT, SUN].map(holds), JSON.stringify(seen(TUE2))).toEqual([['A'], ['A']])
    expect(seen(TUE2).lines).toEqual(['A 24-26 (3)', 'B 27-27 (1)'])
  })
  it('a line left with a weekend alone is hidden, and an older line that still spans it takes the weekend', () => {
    add('A', THU, TUE2); change(THU, 'A', THU); add('B', FRI, MON2); ok(holidayRemove(at(FRI))); add('C', FRI); add('D', MON2)
    expect(lines().map(n => noticeSpan(n)!.name), JSON.stringify(seen(TUE2))).not.toContain('B')
    expect([SAT, SUN].map(holds)).toEqual([['A'], ['A']])
    expect(seen(TUE2).lines).toEqual(['A 23-26 (3)', 'C 24-24 (1)', 'D 27-27 (1)'])
  })
  it('both ends made other holidays: the weekend left is a plain one, on no line', () => {
    add('A', FRI, MON2); ok(holidayRemove(at(FRI))); add('C', FRI); add('D', MON2)
    expect(seen(TUE2).lines).toEqual(['C 24-24 (1)', 'D 27-27 (1)'])
  })
})
it('a Plan holder keeps 142’s line and 149’s line on one day, whichever is newer (D2195, D2202)', () => {
  expect(saveAccess(ACCT.hunter, { grants: { u149: 'plan' } })).toBeNull()
  const holiday = (by: string, unit: string) => { signInAs(by); swapWarWorld(unit); setRole('admin'); add(`Off ${unit}`, FRI) }
  signInAs('kestrel'); duty(FRI, PID.osprey)
  on(15, ++clock)
  holiday('kestrel', 'u149'); holiday('saber', 'u142')
  signInAs('hunter')
  const his = () => lines(PID.hunter).map(n => [noticeSpan(n)!.u, noticeSpan(n)!.days, noticeLeft(n)])
  const both = [['u149', [FRI], 1], ['u142', [FRI], 1]]
  expect(his()).toEqual(both)
  /* the older of the two written again as the newer: still a line each */
  const n149 = NOTICES.find(n => n.to === PID.hunter && noticeSpan(n)?.u === 'u149')!
  n149.at += 48 * 3_600_000
  on(17); expect(his()).toEqual(both)
})
