/* The file format's two new refusals and its third block (9 Sep 26, the
   schema-hardening round):
   · a NAME WITH A COLON is refused, naming the part. Course, syllabus and
     student names are segments of the storage key ('v3:' + course + ':' + syl
     + ':m:' + student), so a colon inside one makes the key read as a
     different record. The app refuses it at every typing point (core.js); a
     file carrying one is refused here, before anything is written.
   · `links` — course → student name → Raptor person id — rides beside charts
     and students, is checked like them, and survives the round trip. */
import { describe, expect, it, vi } from 'vitest'
import { madeOn, buildFile, readFile, FILE_VERSION, suggestedFileName } from './fileFormat.js'

const chart = (name: string) => ({ order: [name], syllabi: { [name]: [{ id: 'ST-01', type: 'acad', prereqs: [] }] }, layouts: {}, eventInfo: {} })
const people = (course: string, syl: string, who: string) => ({
  courses: [course],
  byCourse: { [course]: { plan: {}, bySyllabus: { [syl]: { roster: [who], marks: { [who]: {} }, dates: { [who]: {} } } } } },
})
const file = (parts: any): any => buildFile({ savedAt: 'x', ...parts })

describe('colon relaxation (§8, [TRK-CSID] 1B-ii): chart/syllabus names MAY contain a colon; course names still refuse', () => {
  it('a chart name MAY contain a colon — it is a label now, not a key segment', () => {
    expect(() => readFile(file({ charts: chart('A/G: A/A'), version: 2 }))).not.toThrow()
  })
  it('a course name is STILL refused (its id is the key segment, but reconcile shows the name)', () => {
    expect(() => readFile(file({ students: people('26:A', '2026', 'STUDENT A') }))).toThrow(/course .*“26:A”.*colon/)
  })
  it('a syllabus name on a course MAY contain a colon', () => {
    expect(() => readFile(file({ students: people('26ABSG', 'x:y', 'STUDENT A') }))).not.toThrow()
  })
  it('a crew member MAY contain a colon — the name is a label now, not a key (stable ids, 10 Sep 26)', () => {
    const s = people('26ABSG', '2026', 'A: B'); (s.byCourse['26ABSG'] as any).pace = { 'P:Q': {} }
    expect(() => readFile(file({ students: s }))).not.toThrow()
  })
  it('plain names still pass', () => {
    const f = file({ version: 2, charts: chart('A/G - A/A 2026'), students: people('26ABSG', 'A/G - A/A 2026', "O'BRIEN J") })
    expect(() => readFile(f)).not.toThrow()
  })
})

describe('the roster shape (stable ids, 10 Sep 26)', () => {
  const entries = (course: string, syl: string, roster: any[]) => ({
    courses: [course], byCourse: { [course]: { plan: {}, bySyllabus: { [syl]: { roster, marks: {}, dates: {} } } } },
  })
  it('a legacy string roster still reads', () => {
    expect(() => readFile(file({ students: entries('C', 'S', ['STUDENT A']) }))).not.toThrow()
  })
  it('an entry roster reads — id and name strings, pid optional', () => {
    expect(() => readFile(file({ students: entries('C', 'S', [{ id: 's1', name: 'STUDENT A' }, { id: 's2', name: 'STUDENT B', pid: 'p2' }]) }))).not.toThrow()
  })
  it('a damaged entry is refused, naming the syllabus', () => {
    for (const bad of [{ id: '', name: 'X' }, { id: 's1' }, { name: 'X' }, 5, null])
      expect(() => readFile(file({ students: entries('C', 'S', [bad]) })), JSON.stringify(bad)).toThrow(/crew list for “S”/)
  })
  it('a roster mixing strings and entries is refused', () => {
    expect(() => readFile(file({ students: entries('C', 'S', ['STUDENT A', { id: 's1', name: 'B' }]) }))).toThrow(/crew list for “S”/)
  })
  it('a roster that is not a list is refused by name, not by a TypeError', () => {
    for (const bad of ['oops', 5, {}, true])
      expect(() => readFile(file({ students: entries('C', 'S', bad as any) })), JSON.stringify(bad)).toThrow(/crew list for “S”/)
  })
  it('one id twice on a roster and one bare name twice are refused, naming them; two men of one callsign, and one man under two, are not (D4900, 31 Dec 26: refused till then)', () => {
    expect(() => readFile(file({ students: entries('C', 'S', [{ id: 's1', name: 'A' }, { id: 's1', name: 'B' }]) }))).toThrow(/id s1 twice on “S”/)
    expect(() => readFile(file({ students: entries('C', 'S', [{ id: 's1', name: 'A' }, { id: 's2', name: 'A' }]) }))).not.toThrow()
    expect(() => readFile(file({ students: entries('C', 'S', ['A', 'A']) }))).toThrow(/“A” twice on “S”/)
    const two: any = entries('C', 'S', [{ id: 's1', name: 'A' }]); two.byCourse.C.bySyllabus.T = { roster: [{ id: 's1', name: 'Z' }], marks: {}, dates: {} }
    expect(() => readFile(file({ students: two }))).not.toThrow()
  })
  it('the day a file was made, as Import says it (D4611): the squadron\'s day; the year only when it is another; no date, nothing', () => {
    expect(madeOn('2026-08-03T02:00:00.000Z', '2026-08-12')).toBe('Mon 3 Aug')
    expect(madeOn('2026-08-02T18:30:00.000Z', '2026-08-12'), 'past midnight in Singapore').toBe('Mon 3 Aug')
    expect(madeOn('2025-08-03T02:00:00.000Z', '2026-08-12')).toBe('3 Aug 25')
    expect(madeOn('2025-12-31T17:00:00.000Z', '2026-01-02'), 'already the new year there').toBe('Thu 1 Jan')
    expect(madeOn('2026-09-09T02:00:00.000Z', '2026-09-10'), 'three letters').toBe('Wed 9 Sep')
    for (const none of [null, undefined, '', 'x', 5, {}]) expect(madeOn(none, '2026-08-12')).toBe('')
  })
})

describe('the links block (fileFormat.js)', () => {
  const links = { '26ABSG': { 'STUDENT A': 'bane', 'STUDENT B': 'dj' } }

  it('rides beside charts and students, is flagged in `contains`, and survives the round trip', () => {
    const f = file({ students: people('26ABSG', '2026', 'STUDENT A'), links })
    expect(f.contains).toEqual({ charts: false, students: true, links: true })
    expect(f.links).toEqual(links)
    // eslint-disable-next-line react-doctor/no-json-parse-stringify-clone -- the round trip IS the test: the file as it is written to disk and read back, which is JSON — a structuredClone would skip the very step being checked
    const r = readFile(JSON.parse(JSON.stringify(f)))
    expect(r.links).toEqual(links)
    expect(r.contains.links).toBe(true)
  })

  it('an older file with no links reads as none', () => {
    const f = file({ charts: chart('2026'), version: 2 })
    expect('links' in f).toBe(false)
    expect(f.contains.links).toBe(false)
    const r = readFile(f)
    expect(r.links).toBeNull()
    expect(r.contains.links).toBe(false)
  })

  it('is refused when it is not course → name → id', () => {
    expect(() => readFile(file({ links: [] }))).toThrow(/links/)
    expect(() => readFile(file({ links: { '26ABSG': 'bane' } }))).toThrow(/links/)
    expect(() => readFile(file({ links: { '26ABSG': { 'STUDENT A': 7 } } }))).toThrow(/links/)
    expect(() => readFile(file({ links: { '26ABSG': { 'STUDENT A': '' } } }))).toThrow(/links/)
  })

  it('refuses a colon in a linked course or crew member name too', () => {
    expect(() => readFile(file({ links: { 'A:B': { 'STUDENT A': 'bane' } } }))).toThrow(/course .*“A:B”.*colon/)
    expect(() => readFile(file({ links: { '26ABSG': { 'A:B': 'bane' } } }))).toThrow(/crew member .*“A:B”.*colon/)
  })
})

/* course ids (ARCH-STACK 1B-i, 13 Sep 26): a v2 file keys courses by id; the
   reader accepts either shape but refuses reserved names, bad ids and dups. */
const v2 = (courses: any[], byCourse: any = {}) => ({ courses, byCourse })
describe('the course shape (course ids, 1B-i)', () => {
  it('accepts a v1 string course list and a v2 { id, name } entry list, but not a mix', () => {
    expect(() => readFile(file({ students: v2(['ALPHA'], { ALPHA: { plan: {}, bySyllabus: {} } }) }))).not.toThrow()
    expect(() => readFile(file({ students: v2([{ id: 'c1a', name: 'ALPHA' }], { c1a: { plan: {}, bySyllabus: {} } }) }))).not.toThrow()
    expect(() => readFile(file({ students: v2(['ALPHA', { id: 'c1a', name: 'BRAVO' }]) }))).toThrow(/list of courses .*damaged/)
  })
  it('refuses a reserved course name (either shape, case-insensitive) — it would collide with a global on import', () => {
    for (const n of ['master', 'LINKS', 'Lay', 'courses', 'Syllabus Edit'])
      expect(() => readFile(file({ students: v2([n]) })), n).toThrow(/reserves/)
    expect(() => readFile(file({ students: v2([{ id: 'c1a', name: 'MASTER' }]) }))).toThrow(/reserves/)
  })
  it('refuses a v2 course id that is not a valid minted id (a separator would clobber a global — CSID-07)', () => {
    expect(() => readFile(file({ students: v2([{ id: 'master:lay', name: 'ALPHA' }]) }))).toThrow(/invalid id/)
    expect(() => readFile(file({ students: v2([{ id: 'ALPHA', name: 'ALPHA' }]) }))).toThrow(/invalid id/)
  })
  it('refuses a duplicate course id or name', () => {
    expect(() => readFile(file({ students: v2([{ id: 'c1a', name: 'A' }, { id: 'c1a', name: 'B' }]) }))).toThrow(/id c1a twice/)
    expect(() => readFile(file({ students: v2([{ id: 'c1a', name: 'A' }, { id: 'c2b', name: 'A' }]) }))).toThrow(/“A” is listed twice/)
    expect(() => readFile(file({ students: v2(['A', 'A']) }))).toThrow(/“A” is listed twice/)
  })
  it('refuses a byCourse key that is a reserved name or a colon', () => {
    expect(() => readFile(file({ students: v2(['ALPHA'], { master: { plan: {}, bySyllabus: {} } }) }))).toThrow(/reserves/)
    expect(() => readFile(file({ students: v2(['ALPHA'], { 'A:B': { plan: {}, bySyllabus: {} } }) }))).toThrow(/colon/)
  })
  it('refuses a file written by a newer version', () => {
    const f = file({ students: v2(['ALPHA']) })
    f.version = FILE_VERSION + 1
    expect(() => readFile(f)).toThrow(/newer version/)
  })
})

describe('v3 reference completeness is against the UNION of both catalogues (§15, review CSID-IR-03)', () => {
  /* a v3 file may describe a syllabus identity in the students block while the
     charts block references it — that is resolvable across the file, not a
     malformed reference, so it must NOT be refused at the boundary. */
  it('accepts a chart reference described only in students.sylcat', () => {
    const obj: any = {
      format: 'ocu-tracker', version: 3,
      charts: { order: ['sc0aa'], syllabi: { sc0aa: [{ id: 'X-1', type: 'acad', prereqs: [] }] }, layouts: {}, eventInfo: {}, sylcat: [] },
      students: { sylcat: [{ id: 'sc0aa', name: 'MY CHART' }], courses: [], byCourse: {} },
    }
    expect(() => readFile(obj)).not.toThrow()
  })
  it('still refuses a chart reference described in NEITHER catalogue', () => {
    const obj: any = {
      format: 'ocu-tracker', version: 3,
      charts: { order: ['sc0aa'], syllabi: { sc0aa: [{ id: 'X-1', type: 'acad', prereqs: [] }] }, layouts: {}, eventInfo: {}, sylcat: [] },
      students: { sylcat: [], courses: [], byCourse: {} },
    }
    expect(() => readFile(obj)).toThrow(/do not describe/)
  })
})

/* [TRACKER-EXPORT-NAME-DATE] (9 Dec 26): File → Export names the file by the day it was saved. The date was cut from
   savedAt, a world-clock (UTC) time, so a save at 02:46 on 9 Dec in Singapore was named 8 Dec. The name now carries
   the squadron's calendar day (Singapore's — the Tracker's "today", isoToday, D374's reading), whatever zone the
   device is set to; savedAt inside the file is unchanged. Each case sets its clock and its device zone itself. */
describe('the suggested file name carries the day of the save where the squadron is', () => {
  const at = (iso: string, tz: string, f: () => void) => {
    const was = process.env.TZ
    vi.useFakeTimers({ toFake: ['Date'] })
    try { vi.setSystemTime(new Date(iso)); process.env.TZ = tz; f() }
    finally { vi.useRealTimers(); if (was === undefined) delete process.env.TZ; else process.env.TZ = was }
  }
  it('02:46 on 9 Dec in Singapore (18:46 on 8 Dec, world clock) is named 9 Dec — charts only and with students', () => {
    at('2026-12-08T18:46:37Z', 'Asia/Singapore', () => {
      const savedAt = new Date().toISOString()
      expect(savedAt, 'savedAt stays the world-clock time').toBe('2026-12-08T18:46:37.000Z')
      expect(suggestedFileName({ charts: true, students: false }, savedAt)).toBe('OCU-syllabus-2026-12-09.json')
      expect(suggestedFileName({ charts: true, students: true }, savedAt)).toBe('OCU-syllabus-WITH-STUDENTS-2026-12-09.json')
    })
  })
  it('a device set behind the world clock (Los Angeles, still 8 Dec there) names the same save 9 Dec', () => {
    at('2026-12-08T18:46:37Z', 'America/Los_Angeles', () => {
      expect(new Date().getDate(), 'the premise: the device’s own day is the 8th').toBe(8)
      const savedAt = new Date().toISOString()
      expect(suggestedFileName({ charts: true }, savedAt)).toBe('OCU-syllabus-2026-12-09.json')
      expect(suggestedFileName({ students: true }, savedAt)).toBe('OCU-syllabus-WITH-STUDENTS-2026-12-09.json')
    })
  })
  it('the other edge: 23:30 on 9 Dec in Singapore, on a device already in 10 Dec (Kiritimati), is named 9 Dec', () => {
    at('2026-12-09T15:30:00Z', 'Pacific/Kiritimati', () => {
      expect(new Date().getDate(), 'the premise: the device’s own day is the 10th').toBe(10)
      expect(suggestedFileName({ charts: true }, new Date().toISOString())).toBe('OCU-syllabus-2026-12-09.json')
    })
  })
  it('no saved-at time still reads "undated"', () => {
    expect(suggestedFileName({ charts: true }, null)).toBe('OCU-syllabus-undated.json')
  })
})
