// @vitest-environment jsdom
/* DESIGN 10 (chat 570, 24 Dec 26), first file: WHAT THE DAY KEEPS FOR A ROW THAT IS OFF IT NAMES NOBODY, and the save check.
   Saber (142's master admin) presses; Hunter (prowler) and Ranger (bane) are 142's, Osprey (osp9) is 149's. */
import { afterEach, expect, it } from 'vitest'
import { withThird } from '../test-support/msq-world'
import { stashClear } from '../engine/weekstash'
import { acceptInput } from '../engine/slots'
import { dayNamedIds } from '../engine/publish'
import { SCHED_TYPES, commitSchedVoid, schedWrite } from '../state/sched-commit'
import { afterSchedMutate } from '../state/view'
import { removeInput } from '../ui/inputedit'
import { A, B, FRI, day, inp, start, meeting, lay, publish, signBox, rows, hid, undoN, report } from './kit9'

withThird()
afterEach(() => { stashClear() })
const OSPREY = 'osp9'
const plain = (name: string, who: string) => ({ prog: name, str: '13:00', end: '14:00', who, more: [], rmks: '' })
const put = (row: any): boolean => !!commitSchedVoid(SCHED_TYPES.mutate, () => { day(FRI).ground = [...(day(FRI).ground || []), row] }).ok
const whole = () => JSON.stringify(day(FRI))
const onProg = () => (day(FRI).ground || []).filter((g: any) => [g.who, ...(g.more || [])].includes(OSPREY)).map((g: any) => g.prog)
const mix = (pub: boolean) => { start(); meeting('mix', { people: [{ p: A }, { p: B }, { p: OSPREY }] }); lay(FRI, ['BRIEF', 'mix', 'TAIL']); if (pub) publish(FRI) }

for (const pub of [true, false]) {
  const P = pub ? 'published' : 'not published'
  it(`${P}: the meeting naming Osprey deleted and Friday signed: the day keeps the row's id and place and NOTHING ELSE, and names him nowhere`, () => {
    mix(pub)
    const g = day(FRI).ground as any[], rid = g.find((x: any) => x.src === 'mix').rid, brief = g[0].rid
    expect(whole(), 'the premise: the row names him').toContain(OSPREY)
    removeInput(inp('mix')); signBox(FRI)
    report('a1', pub, day(FRI).groundOff)
    expect(day(FRI).groundOff).toEqual([{ row: { src: 'mix', rid }, after: brief, at: 1 }])
    expect(whole(), 'no part of the stored day names him').not.toContain(OSPREY)
    expect(dayNamedIds(day(FRI)).includes(OSPREY)).toBe(false)
    expect(put(plain('PLANT', OSPREY)), 'so the day is not open to him: a plain row naming him is refused').toBe(false)
    expect(undoN(2)).toEqual(['ok', 'ok'])
    expect((day(FRI).ground as any[]).map((x: any) => x.rid), 'back under its id, in its place').toEqual([brief, rid, g[2].rid])
    expect(hid(FRI)).toEqual([])
  })
  it(`${P}: a name planted in the kept list by hand is refused; anything else planted there is thrown away at the save`, () => {
    start(); lay(FRI, ['BRIEF', 'TAIL']); if (pub) publish(FRI)
    const bad: any = commitSchedVoid(SCHED_TYPES.mutate, () => { day(FRI).groundOff = [{ row: { src: 'ghost', rid: 'x1', prog: 'X', who: OSPREY, more: [OSPREY] }, after: '', at: 0 }] })
    expect(bad.ok, 'Osprey written into the kept list: refused').toBe(false)
    expect(whole()).not.toContain(OSPREY)
    const ok: any = commitSchedVoid(SCHED_TYPES.mutate, () => { day(FRI).groundOff = [{ row: { src: 'ghost', rid: 'x1', prog: 'X', who: A, more: [B], junk: 1 }, after: '', at: 0, extra: { who: A } }] })
    report('a2', pub, ok.ok, day(FRI).groundOff)
    expect(ok.ok).toBe(true)
    expect(day(FRI).groundOff, 'only the four values are kept').toEqual([{ row: { src: 'ghost', rid: 'x1' }, after: '', at: 0 }])
  })
  it(`${P}: READER F'S OPEN EDGE — a row planted under an id no request has, naming Osprey; a request then filed under that id reading "taken off"; then Accepted: he is never in the day`, () => {
    start(); lay(FRI, ['BRIEF', 'TAIL']); if (pub) publish(FRI)
    const one = put({ ...plain('X', OSPREY), src: 'ghost' })
    const after1 = [onProg(), whole().includes(OSPREY), hid(FRI).length]
    meeting('ghost', { acc: 'r' })
    const after2 = [onProg(), whole().includes(OSPREY), rows(FRI).filter(r => /^ghost=/.test(r)).length]
    schedWrite(SCHED_TYPES.mutate, () => { acceptInput(FRI, inp('ghost'), 'g'); afterSchedMutate() })
    const row = (day(FRI).ground as any[]).find((x: any) => x.src === 'ghost')
    report('a3', pub, one, after1, after2, row, day(FRI).groundOff ?? null)
    expect(after1, 'the planted row is off the programme at once, nothing of it kept but its id').toEqual([[], false, 1])
    expect(after2, 'a "taken off" request brings nothing back').toEqual([[], false, 0])
    expect([row.who, ...(row.more || [])], 'Accept makes the row from the request').toEqual([A, B])
    expect(whole()).not.toContain(OSPREY)
    expect(put(plain('PLANT', OSPREY)), 'and he is still refused on a plain row').toBe(false)
  })
  it(`${P}: the same plant, the request then filed under that id NOT taken off: the row that comes back is the request's, in the planted place`, () => {
    start(); lay(FRI, ['BRIEF', 'TAIL']); if (pub) publish(FRI)
    commitSchedVoid(SCHED_TYPES.mutate, () => { (day(FRI).ground as any[]).splice(1, 0, { ...plain('X', OSPREY), src: 'ghost' }) })
    expect(whole()).not.toContain(OSPREY)
    meeting('ghost')
    const g = day(FRI).ground as any[]
    report('a4', pub, rows(FRI))
    expect(g.map((x: any) => x.src || x.prog)).toEqual(['BRIEF', 'ghost', 'TAIL'])
    expect([g[1].who, ...(g[1].more || [])]).toEqual([A, B])
    expect(whole()).not.toContain(OSPREY)
  })
}
