// @vitest-environment node
/* "AFFECTS SCHEDULE · EVERYTHING" — WHICH VIEW A HISTORY LINE IS IN (step 7 of [DRAFT-COUNT-HANDOVER]: his D4204, D4293
   T9, the approved drawing D4295; the design docs/superpowers/briefs/2026-12-15-c406-by-detail/design-v6/design.md §15).
   The table, read off made-up lines; the same table through the app's own doors and the window is
   ui/changes-view.test.tsx. Here too: the stamp is written in ONE place, and the list of Quals columns the schedule reads
   is held to the checks themselves. */
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { affectsSchedule, histKind, histStamp } from './histclass'
import { ELOG, elogClear, elogLoad, logAction, logEdit, type ELogRow } from './editlog'
import { store, storeBackend } from './hooks'
import * as people from './people'
import { DEFAULT_QUAL_COLS } from './qualcols'

const SRC = join(__dirname, '..')
const read = (p: string) => readFileSync(join(SRC, p), 'utf8')
const row = (x: Partial<ELogRow>): ELogRow => ({ seq: 1, lineId: 'a.1', t: 1, who: 'Hex', di: null, date: '2026-07-14', key: '', lbl: '', from: '', to: '', ...x })

/* what the line is · its page · does it affect the schedule */
const TABLE: Array<[string, Partial<ELogRow>, string, boolean]> = [
  ['a flying seat', { key: '1.r1.r2.r3.p', lbl: 'RU BFM · FCP' }, 'schedule', true],
  ['a start time', { key: 'ap:1.r1.str', lbl: 'Programme · SODB · start' }, 'schedule', true],
  ['a scheduler-only note', { key: 'pn:1', lbl: 'Programme notes' }, 'schedule', true],
  ['a line added', { di: 1, lbl: 'Line added', pl: 'row:a.b' }, 'schedule', true],
  ['a cancelled line', { di: 1, lbl: 'CX WX — RU', pl: 'cx:1.r1' }, 'schedule', true],
  ['a template applied', { di: 1, lbl: 'Day template "Standard" applied' }, 'schedule', true],
  ['a plan switched to', { di: 1, lbl: 'Tue is now "Plan B".' }, 'schedule', true],
  ['an earn switch', { di: 1, lbl: 'This day can earn OIL again, and the marks underneath are back' }, 'schedule', true],
  ['a plan merely created', { di: 1, lbl: 'Plan "Plan B" created — a copy of the day as it stood' }, 'schedule', false],
  ['a warning hidden', { sect: 'day', lbl: 'Warning · Ranger — crew rest', pl: 'hide:x' }, 'schedule', true],
  ['signed', { sect: 'day', lbl: 'Signed · CUR CK · Blade', pl: 'sign:cur' }, 'schedule', true],
  ['a sign-off cleared', { sect: 'day', lbl: 'Sign-off cleared · CUR CK', pl: 'sign:cur' }, 'schedule', true],
  ['Sign-offs cleared', { sect: 'day', lbl: 'Sign-offs cleared' }, 'schedule', true],
  ['a publish', { sect: 'day', lbl: 'Published — the Original' }, 'schedule', true],
  ['a withdrawal', { sect: 'day', lbl: 'AL1 withdrawn' }, 'schedule', true],
  ['a Blue / Red answer', { sect: 'day', sub: 'f1', fld: 'mission-role', lbl: 'RU · mission role · Working copy' }, 'schedule', true],
  ['a leave filed', { iid: 'i1', sect: 'abs', sub: 'bane', pl: 'inp:i1', lbl: 'Ranger · LL added · 14 Jul' }, 'inputs', true],
  ['an input’s times', { iid: 'i1', sect: 'abs', sub: 'bane', pl: 'inp:i1:times' }, 'inputs', true],
  ['an input’s OIL answer', { iid: 'i1', sect: 'abs', sub: 'bane', pl: 'inp:i1:oil' }, 'inputs', true],
  ['an input’s documents', { iid: 'i1', sect: 'abs', sub: 'bane', pl: 'inp:i1:docs' }, 'inputs', false],
  ['the LATE mark', { iid: 'i1', sect: 'abs', sub: 'bane', pl: 'inp:i1:late' }, 'inputs', false],
  ['leave approved on the war', { iid: 'i1', iids: ['i1'], sect: 'abs', sub: 'bane', itype: 'LL' }, 'leavewar', true],
  ['approved leave moved', { iid: 'i1', sect: 'abs', sub: 'bane', fld: 'moved' }, 'leavewar', true],
  ['an approval taken back', { iid: 'i1', sect: 'abs', sub: 'bane', fld: 'back' }, 'leavewar', true],
  ['a posting out', { sect: 'abs', sub: 'bane', fld: 'posting' }, 'leavewar', true],
  ['a bid refused', { sect: 'abs', sub: 'bane', lbl: 'Leave War · Ranger · LL 16 Jul: refused' }, 'leavewar', false],
  ['a bid moved', { sect: 'abs', sub: 'bane', fld: 'moved', itype: 'LL' }, 'leavewar', false],
  ['OIL given by hand', { sect: 'abs', sub: 'bane', lbl: 'Leave War · Ranger · FO 14 Jul: OIL award given by Hex · 1 day' }, 'leavewar', false],
  ['a leave balance', { sect: 'abs', sub: 'bane', fld: 'balance' }, 'leavewar', false],
  ['a carried-forward figure', { sect: 'abs', sub: 'bane', fld: 'carried' }, 'leavewar', false],
  ['a grade', { sect: 'abs', sub: 'bane', fld: 'grade' }, 'leavewar', false],
  ['the grades list', { sect: 'day', lbl: 'Leave grades · add Junior OPS' }, 'leavewar', false],
  ['the balances lock', { sect: 'day', lbl: 'Balances locked for members' }, 'leavewar', false],
  ['a calendar note', { sect: 'day', lbl: 'Note “Room 2” · added' }, 'inputs', false],
  ['a calendar note of people', { sect: 'day', lbl: 'Note of people · Ranger added' }, 'inputs', false],
  ['old clutter cleared', { sect: 'day', lbl: 'Cleared 2 items of old clutter on 2026-07-01' }, 'admin', false],
  ['the history cleared', { sect: 'day', lbl: 'Edit history cleared — 3 entries on 2026-07-01' }, 'admin', false],
  ['a man added to the roster', { sect: 'quals', sub: 'x', fld: 'roster' }, 'quals', true],
  ...(['cs', 'q', 'seat', 'pers', 'san', 'sxo', 'archived', 'deleted', 'daar', 'naar', 'scDay', 'scNight'] as const)
    .map(f => [`Quals ${f}`, { sect: 'quals', sub: 'bane', fld: f }, 'quals', true] as [string, Partial<ELogRow>, string, boolean]),
  ...(['mgmt', 'sched', 'nvg', 'imc', 'tf', 'c_low'] as const)
    .map(f => [`Quals ${f}`, { sect: 'quals', sub: 'bane', fld: f }, 'quals', false] as [string, Partial<ELogRow>, string, boolean]),
]

describe('D4204, D4293 — each kind of line: its page, and whether it affects the schedule', () => {
  it.each(TABLE)('%s', (_name, x, page, affects) => {
    expect(histStamp(row(x))).toEqual({ page, affects })
    expect(affectsSchedule(row({ ...x, page: page as any, affects })), 'the view reads the stamp').toBe(affects)
  })

  it('a sentence of a kind the table does not hold is named so (the checker over every command fails it) and is never hidden', () => {
    const x = row({ sect: 'day', lbl: 'Something nobody listed' })
    expect(histKind(x)).toBe('unknown')
    expect(histStamp(x)).toEqual({ page: 'schedule', affects: true })
  })

  it('words typed on the schedule that read like one of the sentences are still the schedule’s', () => {
    expect(histStamp(row({ key: 'dn:1.0', lbl: 'Day note', to: 'Note “Room 2” · added' })).affects).toBe(true)
    expect(histStamp(row({ di: 1, lbl: 'Day template "Plan "B" created — a copy of the day as it stood" applied' })).affects).toBe(true)
  })
})

describe('D4204 — an Undo or a Redo sits in the view of the change it reverses', () => {
  const undo = (x: Partial<ELogRow> = {}) => row({ rv: 'undo', steps: ['p.s1'], sect: 'day', lbl: 'Undo — something', ...x })
  const stamped = (x: Partial<ELogRow>, page: any, affects: boolean) => row({ step: 'p.s1', page, affects, ...x })
  it('one that affects it, and one that does not', () => {
    expect(histStamp(undo(), [stamped({}, 'schedule', true)])).toEqual({ page: 'schedule', affects: true })
    expect(histStamp(undo(), [stamped({}, 'leavewar', false)])).toEqual({ page: 'leavewar', affects: false })
  })
  it('a step of both kinds: one yes is enough', () => {
    expect(histStamp(undo(), [stamped({}, 'inputs', false), stamped({}, 'inputs', true)])).toEqual({ page: 'inputs', affects: true })
  })
  it('a step on two days: each day’s Undo line follows what changed on THAT day', () => {
    const lines = [stamped({ date: '2026-07-14' }, 'inputs', false), stamped({ date: '2026-07-16' }, 'schedule', true)]
    expect(histStamp(undo({ date: '2026-07-14' }), lines)).toEqual({ page: 'inputs', affects: false })
    expect(histStamp(undo({ date: '2026-07-16' }), lines)).toEqual({ page: 'schedule', affects: true })
  })
  it('of a change that wrote no line of its own: never hidden', () => {
    expect(histStamp(undo(), []).affects).toBe(true)
  })
})

describe('D4204 — a line kept before the stamp: what its fields prove, else "Affects schedule"', () => {
  it.each<[string, Partial<ELogRow>, boolean]>([
    ['a TF tick — its field says so', { sect: 'quals', sub: 'bane', fld: 'tf' }, false],
    ['a CAT change', { sect: 'quals', sub: 'bane', fld: 'q' }, true],
    ['a grade', { sect: 'abs', sub: 'bane', fld: 'grade' }, false],
    ['an input’s documents — its place says so', { iid: 'i1', sect: 'abs', sub: 'bane', pl: 'inp:i1:docs' }, false],
    ['a calendar note — only its words say so, and words prove nothing', { sect: 'day', lbl: 'Note “Room 2” · added' }, true],
    ['a plan created — the same', { di: 1, lbl: 'Plan "Plan B" created — a copy of the day as it stood' }, true],
    ['an Undo', { rv: 'undo', steps: ['p.s1'], sect: 'day', lbl: 'Undo — a grade' }, true],
  ])('%s', (_name, x, affects) => { expect(affectsSchedule(row(x))).toBe(affects) })
})

describe('the stamp is written in ONE place, where the line is pushed', () => {
  const mem: Record<string, string> = {}
  beforeEach(() => {
    storeBackend.impl = { getItem: k => mem[k] ?? null, setItem: (k, v) => { if (v === 'null') delete mem[k]; else mem[k] = v }, keys: () => Object.keys(mem) }
    elogClear()
  })
  afterEach(() => { for (const k of store.keys('elog:')) store.set(k, null); elogClear(); storeBackend.impl = null })

  it('a cell edit and a sentence are both kept with it, and a reload reads it back', () => {
    logEdit('ap:0.0.str', '07:45', '07:40')
    logAction(0, 'Plan "Plan B" created — a copy of the day as it stood')
    const want = [{ page: 'schedule', affects: true }, { page: 'schedule', affects: false }]
    const got = () => ELOG.rows.map(r => ({ page: r.page, affects: r.affects }))
    expect(got()).toEqual(want)
    const saved = store.keys('elog:').map(k => store.get(k, null) as any)
    expect(saved.length).toBe(2)
    expect(saved.every(x => x.page && typeof x.affects === 'boolean'), 'on the saved row too').toBe(true)
    elogLoad()
    expect(got(), 'after a reload').toEqual(want)
  })

  it('no caller hands it in: only the one writer and the table name it', () => {
    const files: string[] = []
    const walk = (d: string) => {
      for (const f of readdirSync(d)) {
        const p = join(d, f)
        if (statSync(p).isDirectory()) walk(p)
        else if (/\.tsx?$/.test(f) && !/\.test\./.test(f)) files.push(p)
      }
    }
    walk(SRC)
    const naming = files.filter(p => /\bhistStamp\(|\baffects\??\s*:/.test(readFileSync(p, 'utf8'))).map(p => p.slice(SRC.length + 1).replaceAll('\\', '/')).sort()
    expect(naming).toEqual(['engine/editlog.ts', 'engine/histclass.ts'])
    expect((read('engine/editlog.ts').match(/histStamp\(/g) || []).length, 'one call').toBe(1)
  })
})

/* the list lives beside the checks (engine/people.ts); a check that starts to read another column must add it there first */
describe('the Quals columns the schedule prints or checks', () => {
  const cols = [...new Set([...DEFAULT_QUAL_COLS.map(c => c.k), 'q', 'seat', 'pers'])]
  /* the columns a piece of code reads: `.scDay`, `['naar']`, `'NAAR'?'naar':…` */
  const reads = (src: string) => cols.filter(k => new RegExp(`(\\.|['"])${k}\\b(?!\\s*\\()`).test(src))
  const CHECKS = ['engine/validate.ts', 'engine/events.ts', 'engine/avail.ts', 'engine/reporting.ts']
  const helpersOf = (src: string) => [...src.matchAll(/import\s*\{([^}]*)\}\s*from\s*'\.\/people'/g)]
    .flatMap(m => m[1]!.split(',').map(s => s.trim().split(/\s+as\s+/)[0]!)).filter(Boolean)
  const bodies = (names: string[]) => names.map(n => (people as any)[n]).filter(f => typeof f === 'function').map(f => String(f)).join('\n')
  const list = (): Set<string> | undefined => (people as any).QUALS_THE_SCHEDULE_READS

  it('a check reads no column the list does not name', () => {
    expect(list(), 'the one list').toBeTruthy()
    const seen = new Set<string>()
    for (const f of CHECKS) { const src = read(f); for (const k of [...reads(src), ...reads(bodies(helpersOf(src)))]) seen.add(k) }
    for (const k of ['daar', 'naar', 'scDay', 'scNight', 'seat', 'q', 'san']) expect(seen.has(k), `${k} is seen being read — the search works`).toBe(true)
    expect([...seen].filter(k => !list()!.has(k)), 'read by a check, not on the list').toEqual([])
  })
  it('…and the search does find a new one: a check that read NVG, or asked who is a Scheduler', () => {
    expect(reads('if(!p.quals.nvg)warn()')).toEqual(['nvg'])
    expect(reads(bodies(['isScheduler']))).toEqual(['sched'])
  })
  it('every mark a published day prints is on it (publish.ts attrsOf)', () => {
    const body = /const attrsOf=\(p:any,iso\?:any\)=>p\?\{([^}]*)\}/.exec(read('engine/publish.ts'))![1]!
    const marks = [...body.matchAll(/(\w+):/g)].map(m => m[1]!)
    expect(marks).toEqual(['q', 'seat', 'pers', 'san', 'sxo', 'archived'])
    expect(marks.filter(k => !list()?.has(k))).toEqual([])
  })
})
