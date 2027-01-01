// A PUBLIC HOLIDAY OR AN OFF DAY, WRITTEN AS THE WAR'S OWN RECORD — the pure half of the Holidays list's three writers
// (the build plan docs/superpowers/plans/2026-10-07-inputs-sans-redesign-plan.md §3.4; owner D631, D638).
//
// A public holiday and an Off day each have TWO DOORS onto ONE record (D638): the Leave War's Event row, and the
// Holidays list in Days. There is no second record: a holiday IS a day event carrying a kind tag (`off` = public
// holiday, `free` = Off day), or a merged band of them over a run of dates — exactly what the Event sheet writes. So
// the list's writers are these three small transformations of a Period, and the store wraps each in one named command
// (state/store.ts holidayAdd / holidayChange / holidayRemove).
//
// - `freeEventLine` — the first Event row with nothing on it across the WHOLE range (a day's own text, or a band).
// - `withHoliday`   — one day is that day's tagged event; a run is ONE merged band. The kind rides the event itself
//                     (its instance tag), so a name of the squadron's own ("National Day") needs no matching type.
// - `withoutHoliday`— takes away the record a list line stands for, and ONLY while it is still what the line said: a
//                     line read a moment ago may have been changed since on the Leave War, and removing "whatever is
//                     there now" would delete somebody's SC week. Null = no longer there.
// A seeded holiday flag (`DayInfo.ph`, written by nothing but the seed) goes with the public holiday on its day:
// otherwise the removed holiday would come straight back in the list as a bare "PH".

import { classifyEvent, defKey, type EventDef, type EventKind } from './eventdefs'
import { dayStored, sameEvent } from './eventlist'
import { normShort } from './eventshort'
import { writeDayEvent, type Period } from './period'

export type HolidayKind = 'ph' | 'off'
/** what the list's form holds: the kind, a name (empty = the kind's usual word), the first and last day */
export interface HolidayDraft {
  kind: HolidayKind; name: string; from: string; to: string
  /** what the calendars and the grid print for it ("On grid" — the build plan §3.12, D652); absent = none of its own */
  short?: string
}
/** the record a list line stands for, as it was read (sync.ts holidaysIn) */
export interface HolidayRef {
  warId: string
  /** a day's own Event line (one day, or the same word repeated over a run), a merged band, or the seeded flag alone */
  src: 'day' | 'band' | 'flag'
  /** its Event row; null for a flag */
  line: number | null
  from: string
  to: string
  kind: HolidayKind
  name: string
  /** what it prints — its own short form, else its preset's, else one derived from its name (eventdefs.ts shortOf);
   *  filled by the reader (sync.ts holidaysIn), never matched on by the writers */
  short?: string
}
export const MAX_HOLIDAY_NAME = 40
export const holidayEventKind = (k: HolidayKind): EventKind => (k === 'ph' ? 'off' : 'free')

/** a real calendar date written yyyy-mm-dd (2026-02-30 is not one) — through UTC, as every date here */
export function validDate(v: unknown): v is string {
  if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false
  const d = new Date(Date.UTC(+v.slice(0, 4), +v.slice(5, 7) - 1, +v.slice(8, 10)))
  return d.toISOString().slice(0, 10) === v
}

/** the first Event row (of `rows`) free on every date of the range, or -1 */
export function freeEventLine(p: Period, rows: number, from: string, to: string): number {
  for (let line = 0; line < rows; line++) {
    if (p.bands.some(b => b.line === line && b.from <= to && from <= b.to)) continue
    if (p.days.some(d => d.date >= from && d.date <= to && !!d.events[line])) continue
    return line
  }
  return -1
}

/** the period with the holiday written on `line` — which the caller found free across the range. `own`: the kind written on it where that is not simply the
 *  holiday's: a changed holiday whose kind he left alone goes on storing what it stored (null, none: it follows its preset). `at`: the place in the list of the bar it replaces; none, it goes last */
export function withHoliday(p: Period, line: number, h: HolidayDraft, own?: EventKind | null, at = -1): Period {
  const kind = own === undefined ? holidayEventKind(h.kind) : own
  /* text, kind and short form are written together (the build plan §3.12) */
  const short = normShort(h.short)
  if (h.from === h.to) return { ...p, days: p.days.map(d => (d.date === h.from ? writeDayEvent(d, line, h.name, kind, short) : d)) }
  const bar = { line, from: h.from, to: h.to, text: h.name, kind, ...(short ? { short } : {}) }
  return { ...p, bands: at < 0 ? [...p.bands, bar] : [...p.bands.slice(0, at), bar, ...p.bands.slice(at)] }
}

/** the period with that record taken away — null where it is no longer what the line said.
 *  WHAT THE LINE SAID is its row, its dates, its name AND ITS KIND — and, for a run of repeated days, EVERY day of the run
 *  (Sol's read of the calendar job's bug check, 8 Oct 26 — S1): the match once ignored the kind and took one surviving
 *  day for the run, so a holiday form left open while its event was made a working event on the Leave War — same name,
 *  same date — could still delete it, or write the old holiday back over it. `defs` (the squadron's event types) says
 *  what kind an event without a kind of its own is; without it the kind is not checked (the engine's own callers). */
export function withoutHoliday(p: Period, ref: HolidayRef, defs?: EventDef[]): Period | null {
  const inRun = (date: string) => date >= ref.from && date <= ref.to
  const want = holidayEventKind(ref.kind)
  const kindIs = (text: string, own: EventKind | null | undefined) => !defs || (own ?? classifyEvent(defs, text)) === want
  /* the seeded flag under a public holiday goes with it */
  const unflag = ref.kind === 'ph'
  if (ref.src === 'band') {
    const band = p.bands.find(b => b.line === ref.line && b.from === ref.from && b.to === ref.to && defKey(b.text) === defKey(ref.name))
    if (!band || !kindIs(band.text, band.kind)) return null
    return {
      ...p,
      bands: p.bands.filter(b => b !== band),
      days: unflag && p.days.some(d => inRun(d.date) && d.ph) ? p.days.map(d => (inRun(d.date) && d.ph ? { ...d, ph: false } : d)) : p.days,
    }
  }
  if (ref.src === 'day') {
    const line = ref.line
    if (line == null) return null
    let hit = false
    /* every day of the run must still be that holiday — one that has changed means the line is no longer what it said */
    if (defs && p.days.some(d => inRun(d.date) && !(d.events[line] && defKey(d.events[line]!) === defKey(ref.name) && kindIs(d.events[line]!, d.eventKinds?.[line])))) return null
    /* …and the one event the line stood for: a day of it that stands on its own by now is another event (his D4971), and would have gone with it */
    const first = defs && p.days.find(d => inRun(d.date))
    if (defs && first && p.days.some(d => inRun(d.date) && !sameEvent(defs, dayStored(first, line), dayStored(d, line)))) return null
    const days = p.days.map(d => {
      const t = d.events[line]
      if (!inRun(d.date) || !t || defKey(t) !== defKey(ref.name)) return d
      hit = true
      const out = writeDayEvent(d, line, '', null)
      return unflag && out.ph ? { ...out, ph: false } : out
    })
    return hit ? { ...p, days } : null
  }
  let hit = false
  const days = p.days.map(d => {
    if (!inRun(d.date) || !d.ph) return d
    hit = true
    return { ...d, ph: false }
  })
  return hit ? { ...p, days } : null
}
