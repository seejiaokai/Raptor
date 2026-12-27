/* WHICH VIEW OF "ALL CHANGES" A HISTORY LINE IS IN, AND WHICH PAGE IT BELONGS TO (step 7 of [DRAFT-COUNT-HANDOVER] — his
   D4204, D4293 T9; the design docs/superpowers/briefs/2026-12-15-c406-by-detail/design-v6/design.md §15).

   The changes window's "All changes" has two views: "Affects schedule" and "Everything". Four questions of each change —
   does it change what the schedule says or publishes, who is available or qualified, a scheduling warning, or which
   version is out or signed? One yes puts it in "Affects schedule"; "Everything" is the whole record.

   THE STAMP is worked out FROM THE LINE ITSELF, in the one place a line is pushed (engine/editlog.ts push) — never handed
   in by a caller, so no writer can forget it and none can say it wrongly — and saved on it: `page` (for a page's own
   History later, [HIST-PER-PAGE]) and `affects`. One line cannot say what it is about: an Undo or a Redo of a change that
   wrote no line of its own. Its writer names the KIND of change (state/changelines.ts linelessKind), a row of the table and
   never a view, and nothing of that is saved but the stamp it gives.
   The table is KINDS below; a new kind of line is a new row there. Until it has one it is `unknown`, shown under "Affects
   schedule", and the checker over every command the tests run fails it (src/testing/histstamp-guard.ts). What can be told
   to be new: a sentence filed under "The day", and a field of a man's Leave War or Quals line that nobody has named. A new
   sentence with no section is read as the schedule's, and a new detail of an input as the input's: shown too, not failed.
   Few imports, all light: this is asked for every line kept. */
import type { ELogRow } from './editlog'
import { QUALS_THE_SCHEDULE_READS } from './people'
import { DEFAULT_QUAL_COLS, qualColsOf } from './qualcols'
import { UNIT } from './unitview'

export type HistPage = 'schedule' | 'inputs' | 'leavewar' | 'quals' | 'admin'
export type HistStamp = { page: HistPage; affects: boolean }

const KINDS = {
  /* what the schedule says: a cell (a seat, a time, a note — scheduler-only ones too), a row added or removed, a cancel, a
     template applied, what a plan switch or a loaded version changed, the earn switches */
  cell: { page: 'schedule', affects: true },
  scheduleAct: { page: 'schedule', affects: true },
  /* a plan merely created: the day's own words stand as they were */
  planCreated: { page: 'schedule', affects: false },
  warning: { page: 'schedule', affects: true },          // hidden, or flagged again
  signOff: { page: 'schedule', affects: true },          // signed, cleared, "Sign-offs cleared"
  issue: { page: 'schedule', affects: true },            // a publish, a withdrawal
  missionRole: { page: 'schedule', affects: true },      // a formation's Blue / Red answer, filed under its line
  /* who is away or busy */
  input: { page: 'inputs', affects: true },              // filed, deleted, and every detail of it but the two below
  inputDocuments: { page: 'inputs', affects: false },
  lateMark: { page: 'inputs', affects: false },
  warDecision: { page: 'leavewar', affects: true },      // leave approved, moved, taken back — an OIL day off among them
  posting: { page: 'leavewar', affects: true },
  /* the Leave War's own business: a bid never approved (refused, moved, re-typed, deleted), OIL given by hand and every
     other entry typed on a counter — his balance, not his availability */
  bidOrAward: { page: 'leavewar', affects: false },
  leaveFigure: { page: 'leavewar', affects: false },     // a balance, its carried-forward part, a grade
  leaveSetup: { page: 'leavewar', affects: false },      // the grades list, the balances lock
  /* a person: the marks the schedule prints or checks, his callsign, a man added or deleted (D4293 T9) */
  person: { page: 'quals', affects: true },
  otherTick: { page: 'quals', affects: false },          // …and his initials, flight and remarks, on no line but an Undo's
  calendarNote: { page: 'inputs', affects: false },
  clearedClutter: { page: 'admin', affects: false },     // old calendar notes and day titles, cleared on Admin → Data
  clearedHistory: { page: 'admin', affects: false },
  /* a line of a kind nobody has listed: never hidden */
  unknown: { page: 'schedule', affects: true },
} as const satisfies Record<string, HistStamp>
export type HistKind = keyof typeof KINDS

const PAGES: ReadonlySet<string> = new Set(Object.values(KINDS).map(k => k.page))
export const isHistPage = (v: unknown): v is HistPage => typeof v === 'string' && PAGES.has(v)

/* THE SENTENCES FILED UNDER "THE DAY" carry no field that says what they are — only their opening words, which the app
   writes itself (state/changelines.ts, ui/oilsign.ts, ui/interactions.ts, ui/inputedit.tsx). Anything a person typed comes
   after them */
const DAY_SENTENCES: ReadonlyArray<readonly [RegExp, HistKind]> = [
  [/^(Signed · |Sign-off cleared · |Sign-offs cleared$)/, 'signOff'],
  [/^Published — |^(The Original|AL\d+) withdrawn$/, 'issue'],
  [/^Warning · /, 'warning'],
  [/^Note (“|of people · )/, 'calendarNote'],
  [/^(Leave grades · |Balances (locked|unlocked) for members$)/, 'leaveSetup'],
  [/^Cleared \d+ items? of old clutter /, 'clearedClutter'],
  [/^Edit history cleared — /, 'clearedHistory'],
]
const PLAN_CREATED = /^Plan ".*" created — a copy of the day as it stood$/

/* the marks of a person that count, by the field his line keeps (state/changelines.ts personLines) */
const PERSON_FIELDS: ReadonlySet<string> = new Set(['cs', 'roster', 'deleted', ...QUALS_THE_SCHEDULE_READS])
/* …and those that are records alone: no schedule prints them and no check reads them (D4204). A column a squadron ADDED
   ITSELF is known by the list the app holds of its columns; a new column of the app's own is named here, or beside the
   checks (engine/people.ts), or it is unknown */
const RECORD_TICKS: ReadonlySet<string> = new Set(['mgmt', 'sched', 'nvg', 'imc', 'tf'])
const ownColumn = (r: Line) => !DEFAULT_QUAL_COLS.some(c => c.k === r.fld) && qualColsOf(r.u ?? UNIT).some(c => c.k === r.fld)
const FIGURES: ReadonlySet<string> = new Set(['balance', 'carried', 'grade'])
/* what a Leave War line about a bid says happened to it, where it says so by a field (state/changelines.ts, THE MACHINE
   MARKS); a bid refused or put back, and OIL or any other entry given by hand, carry none */
const BID_FIELDS: ReadonlySet<string> = new Set(['moved', 'deleted', 'kind', 'withdrawn'])

type Line = Pick<ELogRow, 'key' | 'lbl'> & Partial<ELogRow>
/* WHAT A LINE IS, by its fields — and, as it is written, by the app's own opening words where it has none. `words` off
   for a line kept before the stamp: a sentence proves nothing about it (D4204 — an old line is never hidden by a guess) */
export function histKind(r: Line, words = true): HistKind {
  if (r.key) return 'cell'
  if (r.iid) {
    /* an input's own line names its place, `inp:<id>[:<detail>]`; one with none is the war's decision about approved leave
       (state/changelines.ts warInputLines) */
    if (!r.pl) return 'warDecision'
    const detail = r.pl.slice(`inp:${r.iid}`.length)
    return detail === ':docs' ? 'inputDocuments' : detail === ':late' ? 'lateMark' : 'input'
  }
  if (r.fld === 'mission-role') return 'missionRole'
  if (r.sect === 'quals') return !r.fld ? 'unknown' : PERSON_FIELDS.has(r.fld) ? 'person' : RECORD_TICKS.has(r.fld) || ownColumn(r) ? 'otherTick' : 'unknown'
  if (r.sect === 'abs') return !r.fld || BID_FIELDS.has(r.fld) ? 'bidOrAward' : r.fld === 'posting' ? 'posting' : FIGURES.has(r.fld) ? 'leaveFigure' : 'unknown'
  if (r.sect === 'day') return (words && DAY_SENTENCES.find(([says]) => says.test(r.lbl))?.[1]) || 'unknown'
  return words && PLAN_CREATED.test(r.lbl) ? 'planCreated' : 'scheduleAct'
}

const over = (a: string | null | undefined, b: string | null | undefined, from: string, to: string) => !!a && a <= to && from <= (b && b > a ? b : a)
/* does a line stand on any day between these two? */
const between = (r: Partial<ELogRow>, from: string, to: string) =>
  (r.days ? r.days.some(d => from <= d && d <= to) : over(r.date, r.end, from, to))
  || (r.wdays ? r.wdays.some(d => from <= d && d <= to) : over(r.wdate, r.wend, from, to))

/* THE STAMP OF A LINE. `reversed` — for an Undo's or a Redo's own line, the lines of the steps it took back or brought back:
   it goes with the change it reverses (D4204), day by day where that change stood on several; one yes is enough, as for any
   change. A step whose change wrote no line of its own (a bid placed, a calendar note's people put in another order) has
   none to read: `was` is the kind of change it was, as the Undo's writer read it off the step itself, so a bid's Undo and a
   note's go where the bid and the note belong. Where he could not name one it is `unknown`, and never hidden */
export function histStamp(r: Line, reversed: readonly ELogRow[] = [], was: HistKind = 'unknown'): HistStamp {
  if (!r.rv) return KINDS[histKind(r)]
  const here = r.date ? reversed.filter(x => between(x, r.date!, r.end || r.date!)) : []
  const of = here.length ? here : reversed
  if (!of.length) return KINDS[was]
  const pages = new Set(of.map(x => x.page ?? 'schedule'))
  return { page: pages.size === 1 ? [...pages][0]! : 'schedule', affects: of.some(affectsSchedule) }
}

/* is this line under "Affects schedule"? Its stamp says; one kept before the stamp, what its fields prove — an Undo's prove
   nothing */
export function affectsSchedule(r: Line): boolean {
  if (typeof r.affects === 'boolean') return r.affects
  return r.rv ? true : KINDS[histKind(r, false)].affects
}
