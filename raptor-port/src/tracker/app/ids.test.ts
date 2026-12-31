// src/tracker/app/ids.test.ts
/* The one converter from name keys to enrolment ids (stable-ids, 10 Sep 26):
   used once per course at load (core.js migrateIds) and on every import
   (applyStudents), so the two paths cannot drift. */
import { describe, expect, it } from 'vitest'
import { isEntry, mintId, reconcileIds, upgradeCourseBlock } from './ids.js'

const legacy = () => ({
  plan: { sylName: 'A' },
  bySyllabus: {
    A: { roster: ['STUDENT A', 'STUDENT B'], marks: { 'STUDENT A': { 'ST-01': { g: 'dco' } } }, dates: { 'STUDENT B': { lastSyll: '2026-01-01' } } },
    B: { roster: ['STUDENT A'], marks: { 'STUDENT A': { 'ST-02': { g: 'dpco' } } }, dates: {} },
  },
  lulls: { 'STUDENT A': [{ start: '2026-02-01', end: '2026-02-03' }] },
  pace: { 'STUDENT B': { epw: '3' } },
})

describe('upgradeCourseBlock', () => {
  it('turns string rosters into entries — the same name on two syllabi is ONE id — and re-keys every map', () => {
    const { block, ids } = upgradeCourseBlock(legacy(), { 'STUDENT A': 'p1' })
    const a = ids['STUDENT A'], b = ids['STUDENT B']
    expect(a).toMatch(/^s[0-9a-z]+$/); expect(b).toMatch(/^s[0-9a-z]+$/); expect(a).not.toBe(b)
    expect(block.bySyllabus.A.roster).toEqual([{ id: a, name: 'STUDENT A', pid: 'p1' }, { id: b, name: 'STUDENT B' }])
    expect(block.bySyllabus.B.roster).toEqual([{ id: a, name: 'STUDENT A', pid: 'p1' }])
    expect(block.bySyllabus.A.marks).toEqual({ [a]: { 'ST-01': { g: 'dco' } } })
    expect(block.bySyllabus.A.dates).toEqual({ [b]: { lastSyll: '2026-01-01' } })
    expect(block.bySyllabus.B.marks).toEqual({ [a]: { 'ST-02': { g: 'dpco' } } })
    expect(block.lulls).toEqual({ [a]: [{ start: '2026-02-01', end: '2026-02-03' }] })
    expect(block.pace).toEqual({ [b]: { epw: '3' } })
    expect(block.plan).toEqual({ sylName: 'A' })
  })
  it('an entry already an object is kept as it is, and lends its id to no bare name (D4900, 31 Dec 26: lent till then)', () => {
    const src: any = legacy(); src.bySyllabus.A.roster[0] = { id: 'sfixed', name: 'STUDENT A' }
    const { block, ids } = upgradeCourseBlock(src, null)
    expect(block.bySyllabus.A.roster[0]).toEqual({ id: 'sfixed', name: 'STUDENT A' })
    expect(ids['STUDENT A']).not.toBe('sfixed')
    expect(block.bySyllabus.B.roster[0]).toEqual({ id: ids['STUDENT A'], name: 'STUDENT A' })
    expect(block.bySyllabus.B.marks).toEqual({ [ids['STUDENT A']!]: { 'ST-02': { g: 'dpco' } } })
  })
  it('a link for a name not on any roster is ignored; a non-string entry is dropped', () => {
    const src: any = legacy(); src.bySyllabus.A.roster.push(7)
    const { block } = upgradeCourseBlock(src, { NOBODY: 'p9' })
    expect(block.bySyllabus.A.roster.length).toBe(2)
    expect(block.bySyllabus.A.roster.some((r: any) => r.pid)).toBe(false)
  })
  it('does not mutate its input', () => {
    const src = legacy(); const copy = structuredClone(src)
    upgradeCourseBlock(src, null); expect(src).toEqual(copy)
  })
  it('re-keys ONLY a syllabus whose roster was strings; an entry-keyed syllabus and its maps are left exactly as they are (review finding 5)', () => {
    const src: any = legacy()
    src.bySyllabus.B = { roster: [{ id: 'sfixed', name: 'STUDENT A' }], marks: { sfixed: { 'ST-02': { g: 'dpco' } }, 'STUDENT A': { stray: 1 } }, dates: {} }
    const { block, ids } = upgradeCourseBlock(src, null)
    expect(block.bySyllabus.B.marks).toEqual({ sfixed: { 'ST-02': { g: 'dpco' } }, 'STUDENT A': { stray: 1 } })
    expect(block.bySyllabus.A.marks).toEqual({ [ids['STUDENT A']!]: { 'ST-01': { g: 'dco' } } })
  })
  it('a prototype-named key never leaks through the lookup', () => {
    const src: any = legacy(); src.bySyllabus.A.marks.constructor = { x: 1 }; src.bySyllabus.A.marks.__proto__ = { y: 2 }
    const { block, ids } = upgradeCourseBlock(src, null)
    expect(Object.prototype.hasOwnProperty.call(block.bySyllabus.A.marks, 'constructor')).toBe(true)
    expect(block.bySyllabus.A.marks.constructor).toEqual({ x: 1 })
    expect(Object.keys(block.bySyllabus.A.marks).sort()).toEqual([ids['STUDENT A'], 'constructor'].sort())
  })
  it('refuses a conflict: two entries with one id on a roster, a bare name twice, a bare name that is an entry\'s id; names alone say nothing between entries (D4900)', () => {
    const dup: any = legacy(); dup.bySyllabus.A.roster = [{ id: 's1', name: 'X' }, { id: 's1', name: 'Y' }]
    expect(() => upgradeCourseBlock(dup, null)).toThrow(/id .*s1.* twice on “A”/)
    const two: any = legacy(); two.bySyllabus.A.roster = [{ id: 's1', name: 'X' }]; two.bySyllabus.B.roster = [{ id: 's1', name: 'Z' }]
    expect(() => upgradeCourseBlock(two, null)).not.toThrow()
    const nm: any = legacy(); nm.bySyllabus.A.roster = [{ id: 's1', name: 'X' }, { id: 's2', name: 'X' }]
    expect(() => upgradeCourseBlock(nm, null)).not.toThrow()
    const mixed: any = legacy(); mixed.bySyllabus.A.roster = ['X', 'X']
    expect(() => upgradeCourseBlock(mixed, null)).toThrow(/“X” twice on “A”/)
    const both: any = legacy(); both.bySyllabus.A.roster = [{ id: 's1', name: 'X' }]; both.bySyllabus.B.roster = ['s1']
    expect(() => upgradeCourseBlock(both, null)).toThrow(/s1.* also a name/)
  })
  it('a syllabus literally named "__proto__" round-trips as data, and a mark keyed "__proto__" on an entry-keyed syllabus survives', () => {
    // Object.defineProperty, not assignment: `obj.__proto__ = x` or an
    // object-literal `{'__proto__': x}` key hits the inherited accessor and
    // sets the object's actual prototype instead of creating an own
    // property. defineProperty (like JSON.parse on a real file) always
    // writes a genuine own data property named "__proto__".
    const src: any = legacy()
    src.bySyllabus.C = { roster: [{ id: 'sfixed2', name: 'STUDENT Q' }], marks: {}, dates: {} }
    Object.defineProperty(src.bySyllabus, '__proto__', { value: { roster: ['Q'], marks: {}, dates: {} }, enumerable: true, writable: true, configurable: true })
    Object.defineProperty(src.bySyllabus.C.marks, '__proto__', { value: { g: 'dco' }, enumerable: true, writable: true, configurable: true })
    const { block, ids } = upgradeCourseBlock(src, null)
    expect(Object.prototype.hasOwnProperty.call(block.bySyllabus, '__proto__')).toBe(true)
    expect(block.bySyllabus.__proto__.roster).toEqual([{ id: ids['Q'], name: 'Q' }])
    expect(Object.prototype.hasOwnProperty.call(block.bySyllabus.C.marks, '__proto__')).toBe(true)
    expect(block.bySyllabus.C.marks.__proto__).toEqual({ g: 'dco' })
  })
  it('refuses a roster that is not a list, whether a string or a plain object', () => {
    const strRoster: any = legacy(); strRoster.bySyllabus.A.roster = 'STUDENT A'
    expect(() => upgradeCourseBlock(strRoster, null)).toThrow(/crew list for “A” is not a list/)
    const objRoster: any = legacy(); objRoster.bySyllabus.A.roster = { 0: 'STUDENT A' }
    expect(() => upgradeCourseBlock(objRoster, null)).toThrow(/crew list for “A” is not a list/)
  })
  it('refuses an empty legacy name rather than silently dropping it', () => {
    const src: any = legacy(); src.bySyllabus.A.roster = ['']
    expect(() => upgradeCourseBlock(src, null)).toThrow(/empty name on “A”/)
  })
  it('isEntry and mintId', () => {
    expect(isEntry({ id: 'x', name: 'N' })).toBe(true); expect(isEntry('N')).toBe(false); expect(isEntry({ id: '', name: 'N' })).toBe(false)
    expect(mintId()).not.toBe(mintId())
  })
})

/* WHO A FILE'S STUDENT IS (his D4900, 31 Dec 26). By his person's fixed id, never by a name: the cases that matched by name, kept
   the file's label or refused a shared callsign went with that ruling. */
describe('reconcileIds', () => {
  const file = (): any => ({ plan: {}, lulls: { fA: [1] }, pace: { fA: { epw: '3' }, fB: { epw: '4' } }, bySyllabus: {
    A: { roster: [{ id: 'fA', name: 'ALPHA', pid: 'p1' }, { id: 'fB', name: 'BRAVO', pid: 'p2' }], marks: { fA: { 'ST-01': { g: 'dco' } }, fB: {} }, dates: { fA: { lastSyll: '2026-01-01' } } } } })
  const on = (b: any) => b.bySyllabus.A.roster.map((e: any) => [e.id, e.pid || null])
  it('a man here by his person takes the file\'s record whole, whatever either side calls him; the other gets an id of his own', () => {
    const { block, conflicts } = reconcileIds(file(), [{ id: 'sA', name: 'ANOTHER NAME', pid: 'p1' }, { id: 'sX', name: 'BRAVO', pid: 'p9' }]), b = block.bySyllabus.A.roster[1].id
    expect(conflicts).toEqual([]); expect(on(block)).toEqual([['sA', 'p1'], [b, 'p2']]); expect(['fA', 'fB', 'sA', 'sX']).not.toContain(b)
    expect(block.bySyllabus.A.marks).toEqual({ sA: { 'ST-01': { g: 'dco' } }, [b]: {} }); expect(block.bySyllabus.A.dates).toEqual({ sA: { lastSyll: '2026-01-01' } })
    expect(block.lulls).toEqual({ sA: [1] }); expect(block.pace).toEqual({ sA: { epw: '3' }, [b]: { epw: '4' } })
  })
  it('the file\'s ids crossed with those here: each record follows its man', () => {
    const { block, conflicts } = reconcileIds(file(), [{ id: 'fB', name: 'X', pid: 'p1' }, { id: 'fA', name: 'Y', pid: 'p2' }])
    expect(conflicts).toEqual([]); expect(on(block)).toEqual([['fB', 'p1'], ['fA', 'p2']]); expect(block.bySyllabus.A.marks).toEqual({ fB: { 'ST-01': { g: 'dco' } }, fA: {} }); expect(block.pace).toEqual({ fB: { epw: '3' }, fA: { epw: '4' } })
  })
  it('a course that never held a record keeps the file\'s ids, but for one no key may hold; the input is untouched', () => {
    const src = file(), copy = structuredClone(src); expect(reconcileIds(src, [], true)).toEqual({ block: copy, remapped: {}, conflicts: [] }); expect(src).toEqual(copy)
    for (const id of ['a:b', '__proto__', 'constructor']) { const f = file(); f.bySyllabus.A.roster[0].id = id; expect(reconcileIds(f, [], true).block.bySyllabus.A.roster[0].id).toMatch(/^s[0-9a-z]+$/) }
  })
  it('one linked to nobody keeps his id and matches only one linked to nobody under it, never a man of his name', () => {
    const f = file(); delete f.bySyllabus.A.roster[0].pid
    expect(on(reconcileIds(f, [{ id: 'fA', name: 'ELSE' }, { id: 'sR', name: 'ALPHA', pid: 'p7' }]).block)[0]).toEqual(['fA', null])
  })
  it.each<[string, (f: any) => void, any[]]>([
    ['the file: an id bound to two people on two charts', f => { f.bySyllabus.B = { roster: [{ id: 'fA', name: 'ALPHA', pid: 'p5' }] } }, []],
    ['the file: a person bound to two ids', f => { f.bySyllabus.B = { roster: [{ id: 'fC', name: 'ALPHA', pid: 'p1' }] } }, []],
    ['the file: linked on one chart alone', f => { f.bySyllabus.B = { roster: [{ id: 'fA', name: 'ALPHA' }] } }, []],
    ['here: a person bound to two ids', () => {}, [{ id: 's1', name: 'Q', pid: 'p8' }, { id: 's2', name: 'Q', pid: 'p8' }]],
    ['the file\'s unlinked student under a real man\'s id here', f => { delete f.bySyllabus.A.roster[0].pid }, [{ id: 'fA', name: 'ALPHA', pid: 'p1' }]],
  ])('it says two things, so it is a conflict: %s', (_n, spoil, here) => { const f = file(); spoil(f); expect(reconcileIds(f, here).conflicts.length).toBeGreaterThan(0) })
})
