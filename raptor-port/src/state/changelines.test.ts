// @vitest-environment jsdom
/* EVERY CHANGE TO AN ABSENCE IS A LINE — ONE, FROM EVERY DOOR ([DRAFT-PENDING], 28 Sep 26 — the owner's D263, "2 yes":
   an input edited, cut by a medical, moved, deleted — each a line saying what changed, who and when; Astra DP-03: ONE
   writer, so no door writes a second; DP-05: a line keeps the span before AND after, and shows on both, never between).

   The writer is the command-stream subscriber (state/changelines.ts). These tests go through the app's own write path
   for inputs (writeInputs / writeInputsBatch — every door's funnel), signed in as the admin. */
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { storeBackend } from '../engine/hooks'
import { ELOG, elogClear, rowTouches, todayIso, elogFlush, elogLoad } from '../engine/editlog'
import { PEOPLE } from '../engine/people'
import { updatePersonField } from './quals-write'
import { INPUTS } from '../engine/inputs'
import { inpId } from '../engine/inputs'
import { initStore, resetSession, writeInputs, writeInputsBatch } from './store'
import { signIn, sessionFor } from './accounts'
import { elogReason, changeLinesFor, logReversed } from './changelines'
import { itemOf } from '../ui/changesmodel'
import { installGlobalUndo } from './undo-wire'
import { globalUndo, globalRedo } from '../undo'

const fake = new Map<string, string>()
let ISNAP = ''
beforeAll(() => {
  storeBackend.impl = { getItem: k => (fake.has(k) ? fake.get(k)! : null), setItem: (k, v) => { if (v === 'null') fake.delete(k); else fake.set(k, v) }, keys: () => [...fake.keys()] }
  initStore()
  ISNAP = JSON.stringify(INPUTS)
  resetSession(sessionFor(signIn('ad', 'a') as any))
})
afterAll(() => { storeBackend.impl = null })
beforeEach(() => {
  INPUTS.length = 0
  JSON.parse(ISNAP).forEach((r: any) => INPUTS.push(r))
  /* a fresh history: the lines in memory and their stored rows (one row per line — [DB-READINESS] group A, phase 4.3) */
  elogClear()
  for (const k of [...fake.keys()]) if (k.startsWith('sqn142_elog:')) fake.delete(k)
})

const add = (row: any) => { writeInputs(() => { inpId(row); INPUTS.unshift(row) }); return row }
const lines = () => ELOG.rows.filter(r => r.iid)

describe('an input', () => {
  it('added: ONE line, on the days it covers, naming whose and what', () => {
    const r = add({ person: 'bane', date: 'Aug 1', endDate: 'Aug 2', yr: 2026, allday: true, type: 'LL', remarks: '' })
    expect(lines()).toHaveLength(1)
    const l = lines()[0]!
    expect(l.iid).toBe(r.iid)
    expect(l.lbl).toContain('Ranger')
    expect(l.lbl).toContain('LL')
    expect(l.lbl).toContain('added')
    expect(rowTouches(l, '2026-08-01')).toBe(true)
    expect(rowTouches(l, '2026-08-02')).toBe(true)
    expect(rowTouches(l, '2026-08-03')).toBe(false)
    expect(l.pid).toBe('stiff')                       // Saber made it
    /* its TYPE, by field, so a deleted input's item keeps its name — "Input · Ranger · LL" (Astra's final read, FR-04) —
       and a reload keeps it */
    expect(l.itype).toBe('LL')
    elogFlush(); elogLoad()
    expect(lines()[0]!.itype, 'kept across a reload').toBe('LL')
  })

  it('moved to other dates: ONE line, shown on the old days and the new, never on the days between', () => {
    const r = add({ person: 'bane', date: 'Aug 1', endDate: 'Aug 2', yr: 2026, allday: true, type: 'LL', remarks: '' })
    elogClear()
    writeInputs(() => { r.date = 'Aug 6'; r.endDate = 'Aug 7' })
    expect(lines()).toHaveLength(1)
    const l = lines()[0]!
    expect(l.lbl).toContain('dates')
    for (const d of ['2026-08-01', '2026-08-02', '2026-08-06', '2026-08-07']) expect(rowTouches(l, d), d).toBe(true)
    for (const d of ['2026-08-03', '2026-08-04', '2026-08-05']) expect(rowTouches(l, d), d).toBe(false)
  })

  it('handed to another man: ONE line saying from whom to whom', () => {
    const r = add({ person: 'bane', date: 'Aug 1', yr: 2026, allday: true, type: 'LL', remarks: '' })
    elogClear()
    writeInputs(() => { r.person = 'stiff' })
    expect(lines()).toHaveLength(1)
    expect(lines()[0]!.from).toBe('Ranger')
    expect(lines()[0]!.to).toBe('Saber')
  })

  it('its type, times and remarks: one line each thing that changed', () => {
    const r = add({ person: 'bane', date: 'Aug 1', yr: 2026, allday: true, type: 'LL', remarks: '' })
    elogClear()
    writeInputs(() => { r.type = 'OL'; r.remarks = 'family' })
    expect(lines().map(l => l.lbl.split(' · ').pop())).toEqual(['type', 'remarks'])
  })

  /* the line says what a reader sees: stored times rewritten under an all-day record ("all day" before and after) are no
     change to it — a Save that changed nothing wrote "times: all day → all day" ([HIST-PHONE-HIDE] walk, 28 Sep 26) */
  it('times that read the same before and after are no line; a real change of times is one', () => {
    const r = add({ person: 'bane', date: 'Aug 1', yr: 2026, allday: true, type: 'LL', remarks: '' })
    elogClear()
    writeInputs(() => { r.s = 0; r.e = 1439 })
    expect(lines(), 'still all day').toHaveLength(0)
    writeInputs(() => { r.allday = false; r.s = 540; r.e = 660 })
    expect(lines().map(l => [l.from, l.to])).toEqual([['all day', '09:00–11:00']])
  })

  /* [BLOCK-NO-HISTORY-LINE] (the group-A walk, 30 Sep 26): a document taken off a medical request already filed wrote no
     line — nor did one added; one line each, its count before and after */
  it('a document added to or taken off a filed request: ONE line, its count before and after', () => {
    const r = add({ person: 'bane', date: 'Aug 1', yr: 2026, allday: true, type: 'ATT C', remarks: '', docId: 'd1', docIds: ['d1', 'd2'] })
    elogClear()
    writeInputs(() => { r.docIds = undefined; r.docId = 'd1' })
    expect(lines().map(l => [l.lbl.split(' · ').pop(), l.from, l.to])).toEqual([['documents', '2 documents', '1 document']])
    elogClear()
    writeInputs(() => { delete r.docId })
    expect(lines().map(l => [l.from, l.to])).toEqual([['1 document', 'none']])
    elogClear()
    writeInputs(() => { r.docId = 'd3' })
    expect(lines().map(l => [l.from, l.to])).toEqual([['none', '1 document']])
  })

  it('deleted: ONE line, on the days it covered', () => {
    const r = add({ person: 'bane', date: 'Aug 1', yr: 2026, allday: true, type: 'LL', remarks: '' })
    elogClear()
    writeInputs(() => { INPUTS.splice(INPUTS.indexOf(r), 1) })
    expect(lines()).toHaveLength(1)
    expect(lines()[0]!.lbl).toContain('deleted')
    expect(rowTouches(lines()[0]!, '2026-08-01')).toBe(true)
  })

  it('a door that knows WHY hands its reason to the line, inside its command', () => {
    const row: any = { person: 'bane', date: 'Aug 1', yr: 2026, allday: true, type: 'MC', remarks: '' }
    writeInputsBatch(() => { inpId(row); INPUTS.unshift(row); elogReason(row.iid, 'the tail of a split medical entry') })
    expect(lines()).toHaveLength(1)
    expect(lines()[0]!.lbl).toContain('the tail of a split medical entry')
  })

  it('an edit that changes nothing a person reads writes no line', () => {
    const r = add({ person: 'bane', date: 'Aug 1', yr: 2026, allday: true, type: 'LL', remarks: '' })
    elogClear()
    writeInputs(() => { r.mod = Date.now() })
    expect(lines()).toHaveLength(0)
  })
})

describe('Quals, and a publish or a withdrawal (Fable F3, F5; Astra DP-07)', () => {
  it('a CAT change on Quals is ONE line, "Ranger · CAT", dated the day it was made', () => {
    const was = (PEOPLE as any).bane.q
    const to = was === 'A' ? 'B' : 'A'
    expect(updatePersonField('bane', { cat: to })).toBeNull()
    const q = ELOG.rows.filter(r => r.sect === 'quals')
    expect(q).toHaveLength(1)
    expect(q[0]!.lbl).toBe('Ranger · CAT')
    expect(q[0]!.from).toBe(was)
    expect(q[0]!.to).toBe(to)
    expect(q[0]!.date).toBe(todayIso())
    updatePersonField('bane', { cat: was })
  })

  it('a qualification tick is a line named by its column heading', () => {
    const was = !!(PEOPLE as any).bane.tf
    expect(updatePersonField('bane', { tick: 'tf' })).toBeNull()
    const q = ELOG.rows.filter(r => r.sect === 'quals')
    expect(q.map(r => r.lbl)).toEqual(['Ranger · TF'])
    expect(q[0]!.to).toBe(was ? 'no' : 'yes')
    updatePersonField('bane', { tick: 'tf' })
  })

  it('a publish and a withdrawal are read from the command\'s own boundary: the day and the version', async () => {
    const env: any = { origin: 'user', scope: { module: 'sched' }, changes: [], actor: { role: 'admin' },
      boundary: { kind: 'publish', ids: ['2026-07-14#0'] } }
    changeLinesFor(env)
    changeLinesFor({ ...env, boundary: { kind: 'publish', ids: ['2026-07-14#2'] } })
    changeLinesFor({ ...env, boundary: { kind: 'unpublish', ids: ['2026-07-14#2'] } })
    await turnEnds()
    expect(ELOG.rows.map(r => r.lbl)).toEqual(['Published — the Original', 'Published — AL2', 'AL2 withdrawn'])
    expect(ELOG.rows.every(r => r.date === '2026-07-14' && r.sect === 'day')).toBe(true)
  })

  /* [CHG-BY-ITEM] (Fable F3 / Astra 05): "added to the roster" keeps whose it is, by id, so the changes window files it
     under "Quals · <him>" — never by its words */
  it('a man added to the roster: ONE line keeping whose it is (sub) and what it is (fld "roster")', async () => {
    changeLinesFor({ origin: 'user', scope: { module: 'people' }, actor: { role: 'admin' },
      changes: [{ op: 'put', collection: 'people', id: 'newbie', before: undefined, after: { cs: 'Newbie', q: 'C' } }] } as any)
    await turnEnds()
    expect(ELOG.rows.map(r => [r.lbl, r.sect, r.sub, r.fld])).toEqual([['Newbie · added to the roster', 'quals', 'newbie', 'roster']])
  })

  it('a projection (a reconciler) writes no line, however much it changed', () => {
    changeLinesFor({ origin: 'projection', scope: { module: 'inputs' }, changes: [{ op: 'put', collection: 'inputs', id: 'x', after: { person: 'bane', date: 'Aug 1', type: 'LL' } }] } as any)
    expect(ELOG.rows).toHaveLength(0)
  })
})

/* a line written with no command running is kept at the end of the turn (engine/editlog.ts hold — the group-wide walk's
   finding H2, 30 Sep 26: a line given just BEFORE its command opens rides that command); a test that writes one directly
   waits for the turn to end before it reads the history */
const turnEnds = () => Promise.resolve()

describe('an Undo or a Redo (Astra DP-04)', () => {
  it('a successful Undo is ONE line on the days it touched; the restore itself writes nothing', () => {
    installGlobalUndo()
    const r = add({ person: 'bane', date: 'Aug 1', endDate: 'Aug 2', yr: 2026, allday: true, type: 'LL', remarks: '' })
    elogClear()
    const u = globalUndo()
    expect(u.ok).toBe(true)
    expect(INPUTS.includes(r)).toBe(false)
    expect(ELOG.rows).toHaveLength(1)
    expect(ELOG.rows[0]!.lbl).toMatch(/^Undo/)
    expect(rowTouches(ELOG.rows[0]!, '2026-08-01')).toBe(true)
    expect(rowTouches(ELOG.rows[0]!, '2026-08-02')).toBe(true)
    elogClear()
    expect(globalRedo().ok).toBe(true)
    expect(ELOG.rows.map(x => x.lbl)).toEqual([expect.stringMatching(/^Redo/)])
  })

  /* the change-recording re-test (28 Sep 26, plan §11.9 widened by walker A2-F5): an Undo line appears only where its
     change wrote a line of its own — a Leave War ⚙ setting, opening or closing its dates (D1177) or a Logic rule writes none, so its Undo wrote
     a lone "Undo —" dated today, in a week nobody opens */
  it('an undo of a change that wrote no line of its own writes none either (A2-F5)', async () => {
    logReversed({ label: 'a Leave War setting', forward: [{ op: 'put', collection: 'lw.config', id: 'all', before: {}, after: { sans: true } }] as any }, 'undo')
    logReversed({ label: 'closing bidding 1 Jan – 31 Mar', forward: [{ op: 'put', collection: 'lw.war', id: 'w1', before: { open: [{ from: '2026-01-01', to: '2026-03-31' }] }, after: { open: [] } }] as any }, 'redo')
    logReversed({ label: 'a rule on the Logic page', forward: [{ op: 'put', collection: 'settings', id: 'rules', before: null, after: { v: {} } }] as any }, 'undo')
    await turnEnds()
    expect(ELOG.rows).toHaveLength(0)
    logReversed({ label: 'Hex’s quals', forward: [{ op: 'put', collection: 'people', id: 'rocky', before: { cs: 'Hex' }, after: { cs: 'Hex', q: 'B' } }] as any }, 'undo')
    await turnEnds()
    expect(ELOG.rows.map(r => r.lbl)).toEqual(['Undo — Hex’s quals'])
  })

  /* …and WHERE it stands in "All changes" when it knows no line of the change (D4204): with the change where every record
     says what it was, and under "Affects schedule" the moment one does not. Every step here is unknown to the history */
  describe('D4204 — the view of an Undo that knows no line of its change', () => {
    const put = (collection: string, id: string, before: any, after: any) => ({ op: 'put', collection, id, before, after })
    const note = { id: 'n1', date: '2026-07-17', text: 'Sports day', ids: ['bane', 'stiff'] }, turned = { ...note, ids: ['stiff', 'bane'] }
    const bid = { id: 'r1', kind: 'request', code: 'LL', state: 'pending' }, credit = { id: 'c1', kind: 'credit', code: 'FO', oil: 'auto' }
    const notes = put('plan', 'u142@pp:n1', note, turned), placed = put('lw.cell', 'w1:bane:2026-07-17', null, [bid])
    const leave = { iid: 'i9', person: 'bane', date: 'Jul 17', yr: 2026, allday: true, type: 'LL', mod: '' }
    const man = { cs: 'Ranger', q: 'B', initials: 'RG', quals: { tf: false } }
    it.each<[string, any[], string, boolean]>([
      ['calendar notes alone', [notes], 'inputs', false],
      ['a bid placed and the bell told', [placed, put('notices', 'x', null, { id: 'x' })], 'leavewar', false],
      ['a man’s initials', [put('people', 'bane', man, { ...man, initials: 'RR' })], 'quals', false],
      ['a note and a bid', [notes, placed], 'schedule', true],
      ['a note and an input', [notes, put('inputs', 'i9', leave, { ...leave, mod: 'now' })], 'schedule', true],
      ['a note and the day', [notes, put('days', '13/07/2026#4', {}, { a: 1 })], 'schedule', true],
      ['a note and a day title', [notes, put('plan', 'u142@dm:2026-07-17', 'A', 'B')], 'schedule', true],
      ['a bid gone and approved leave in its place', [put('lw.cell', 'w1:bane:2026-07-17', [bid], null), put('inputs', 'i9', null, leave)], 'schedule', true],
      ['a credit of the schedule', [put('lw.cell', 'w1:bane:2026-07-17', null, [credit])], 'schedule', true],
      ['a bid and a credit together', [put('lw.cell', 'w1:bane:2026-07-17', null, [bid, credit])], 'schedule', true],
      ['his initials and his CAT', [put('people', 'bane', man, { ...man, initials: 'RR', q: 'A' })], 'schedule', true],
      ['a tick', [put('people', 'bane', man, { ...man, quals: { tf: true } })], 'schedule', true],
      ['a man made', [put('people', 'zed', null, man)], 'schedule', true],
    ])('%s', async (_name, forward, page, affects) => {
      for (const dir of ['undo', 'redo'] as const) logReversed({ label: 'it', forward }, dir)
      await turnEnds()
      expect(ELOG.rows.map(r => [r.rv, r.page, r.affects])).toEqual([['undo', page, affects], ['redo', page, affects]])
    })
    /* (these two were in the list above, their Undo and Redo under "Everything" alone, until the day count joined the two-squadron
       work, 27 Dec 26: placing a bid is not listed, so neither is taking it back — D4435, D4511, later than D4204) */
    it.each<[string, any[]]>([
      ['a bid placed', [placed]],
      ['a bid placed on a day with a credit already there', [put('lw.cell', 'w1:bane:2026-07-17', [credit], [credit, bid])]],
    ])('%s: no line of its Undo or its Redo at all', async (_name, forward) => {
      for (const dir of ['undo', 'redo'] as const) logReversed({ label: 'it', forward }, dir)
      await turnEnds()
      expect(ELOG.rows).toEqual([])
    })
  })

  it('a refused Undo writes nothing', () => {
    installGlobalUndo()
    elogClear()
    while (globalUndo().ok) { /* spend every step this session holds */ }
    elogClear()
    expect(globalUndo().ok).toBe(false)
    expect(ELOG.rows).toHaveLength(0)
  })
})

/* D710 (9 Oct 26, confirmed 18 Oct 26 — "as recommended"): a note on the planning calendar had no line in the change
   history at all — not when a delete took a man off it (D337's list then could not name it), not when its words or
   people were changed by hand. Each change to a note is one line, led by the note (its words), on its day. */
describe('D710 — a note on the planning calendar', () => {
  const env = (before: any, after: any): any => ({ origin: 'user', scope: { module: 'sched' }, actor: { role: 'admin' },
    changes: [{ collection: 'plan', id: 'pp:' + (before || after).id, before, after }] })
  const note = { id: 'n710', date: '2026-07-17', text: 'Sports day', ids: ['bane', 'stiff'] }
  it('a man taken off it: one line naming the note and him, on its day', async () => {
    changeLinesFor(env(note, { ...note, ids: ['bane', ''] }))
    await turnEnds()
    const l = ELOG.rows.filter(r => r.sect === 'day')
    expect(l.map(r => r.lbl)).toEqual(['Note “Sports day” · Saber taken off'])
    expect(l[0]!.date).toBe('2026-07-17')
  })
  it('its words changed, a man added, the note added and taken away — each one line', async () => {
    changeLinesFor(env(note, { ...note, text: 'Sports afternoon' }))
    changeLinesFor(env(note, { ...note, ids: ['bane', 'stiff', 'pike'] }))
    changeLinesFor(env(null, note))
    changeLinesFor(env(note, null))
    await turnEnds()
    const l = ELOG.rows.filter(r => r.sect === 'day').map(r => r.lbl)
    expect(l[0]).toBe('Note “Sports day” · words')
    expect(l[1]).toMatch(/^Note “Sports day” · .+ added$/)
    expect(l[2]).toBe('Note “Sports day” · added')
    expect(l[3]).toBe('Note “Sports day” · taken away')
    expect(ELOG.rows.find(r => r.lbl.endsWith('words'))).toMatchObject({ from: 'Sports day', to: 'Sports afternoon' })
  })
  it('moved: its dates read as the window writes a date, over a month and a year too (D4293 T14)', async () => {
    const moved = async (from: string, to: string) => {
      elogClear()
      changeLinesFor(env({ ...note, date: from }, { ...note, date: to }))
      await turnEnds()
      const l = ELOG.rows.filter(r => r.sect === 'day')
      expect(l.map(r => r.lbl)).toEqual(['Note “Sports day” · moved'])
      expect(l[0]!.date, 'filed on the day it moved to').toBe(to)
      return `${l[0]!.from} → ${l[0]!.to}`
    }
    expect(await moved('2026-07-13', '2026-07-15')).toBe('Mon 13 Jul → Wed 15 Jul')
    expect(await moved('2026-07-31', '2026-08-02')).toBe('Fri 31 Jul → Sun 2 Aug')
    expect(await moved('2026-12-31', '2027-01-01')).toBe('Thu 31 Dec → Fri 1 Jan')
  })
  it('a note of people and no words is named as such', async () => {
    const bare = { id: 'n711', date: '2026-07-18', text: '', ids: ['bane'] }
    changeLinesFor(env(bare, { ...bare, ids: [''] }))
    await turnEnds()
    expect(ELOG.rows.filter(r => r.sect === 'day').map(r => r.lbl)).toEqual(['Note of people · Ranger taken off'])
  })
})

/* the night's fresh read of job 5 (1, 2): a note's line is filed under "The day" by its words, never as a man's Leave War
   item; and an Undo of a note change writes its Undo line on the note's day */
describe('D710 — a note line in the changes window, and its Undo', () => {
  const note = { id: 'n712', date: '2026-07-17', text: 'Sports day', ids: ['bane', 'stiff'] }
  it('is not read as a man\u2019s Leave War item', async () => {
    changeLinesFor({ origin: 'user', scope: { module: 'sched' }, actor: { role: 'admin' }, changes: [{ collection: 'plan', id: 'pp:n712', before: note, after: { ...note, ids: ['bane', ''] } }] } as any)
    await turnEnds()
    const row: any = ELOG.rows.find(r => r.sect === 'day')
    expect(row.sub, 'no man\u2019s id rides it').toBeUndefined()
    expect(String(itemOf(row).title)).not.toMatch(/Leave War/)
  })
  it('an Undo of a note change writes its line on the note\u2019s day', async () => {
    logReversed({ label: 'note', forward: [{ collection: 'plan', id: 'pp:n712', before: note, after: { ...note, text: 'x' } } as any] }, 'undo')
    await turnEnds()
    const u: any = ELOG.rows.find(r => /^Undo/.test(r.lbl))
    expect(u, 'an Undo line').toBeTruthy()
    expect(u.date).toBe('2026-07-17')
  })
})

/* A NOTE MADE PUBLIC, OR SCHEDULER-ONLY AGAIN (D1588 — saved with the note and shared). The bug check of 3 Nov 26 found the
   press itself wrote no line in the change history — only its Undo and Redo did — so who made a note public could not be
   found. Pressed through the app's own click router, as the week and the board do. */
describe('a note made public', () => {
  const press = async (key: string) => {
    const { routeClick } = await import('../ui/interactions')
    const b = document.createElement('button'); b.dataset.notepub = key; document.body.appendChild(b)
    try { routeClick({ target: b, stopPropagation() {}, preventDefault() {} } as any) } finally { b.remove() }
  }
  it('writes one line under the note, naming which way, and its Undo words say which way', async () => {
    const { DAYS } = await import('../engine/data')
    const { describeEntry } = await import('../undo/describe')
    ;(DAYS[2] as any).prognotes = 'All crews brief 0700'; delete (DAYS[2] as any).npub
    await press('pn:2')
    expect((DAYS[2] as any).npub, 'premise: the press made it public').toEqual(['pn'])
    const made = ELOG.rows.filter(r => r.key === 'pn:2')
    expect(made, 'one line for the press').toHaveLength(1)
    expect(made[0]!.lbl).toMatch(/Programme notes · view-only/)
    expect([made[0]!.from, made[0]!.to]).toEqual(['scheduler-only', 'public'])
    await press('pn:2')
    const back = ELOG.rows.filter(r => r.key === 'pn:2')
    expect(back, 'a second line for taking it back').toHaveLength(2)
    expect([back.at(-1)!.from, back.at(-1)!.to]).toEqual(['public', 'scheduler-only'])
    /* Undo's words read the step's own note: the second press made it scheduler-only */
    const entry = { type: 'sched.notePub', detail: JSON.stringify({ note: 'pn:2', public: false }), forward: [], inverse: [] } as any
    expect(describeEntry(entry)).toBe('making a note scheduler-only')
    expect(describeEntry({ ...entry, detail: JSON.stringify({ note: 'pn:2', public: true }) })).toBe('making a note public')
  })
})
