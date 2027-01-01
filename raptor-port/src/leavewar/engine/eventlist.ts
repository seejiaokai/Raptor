/* THE EVENTS LIST'S LINES (owner D1500, 29 Oct 26 — "All as recommended": the Event rows' events over the period in
   View, one line each by date, several days one line, its kind's mark, past ones greyed). Pure — the list window
   (ui/EventsSheet.tsx) draws what this returns.

   ONE EVENT, ONE LINE, as the grid shows it: a merged band (`period.bands`) is one line; a word written into each day
   (`day.events[line]`) is one line for every run of next-door days on one row that carry the same event
   (`sameEvent`) — the drawing read the grid's runs the same way (full-m5b-draw.mjs `readEvents`). A word
   under a band is not listed (the grid draws the band over it). Only the Event rows in use (`rows`) are read, as the
   grid draws only those.

   ITS KIND is the event's own tag, else the kind of the preset its word matches (`classifyEvent`) — the fold the grid's
   colour and the event peek already use, so the list never names a kind the grid does not show. */
import { classifyEvent, defKey, shortOf, type EventDef, type EventKind } from './eventdefs'
import { normShort } from './eventshort'
import { bandAt, dayEventKind, dayEventShort, type EventBand, type Period } from './period'

export interface EventLine {
  /** the Event row (0-based) it is on */
  line: number
  from: string
  to: string
  /** its full name, as the event peek shows it */
  text: string
  kind: EventKind | null
  /** its last day is before today */
  past: boolean
}

const nextDay = (iso: string): string => {
  const d = new Date(iso + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + 1); return d.toISOString().slice(0, 10)
}

type Day = Period['days'][number]
/** what an event stores, a day's word or a merged bar alike: its name, and the kind and letters written on it, if any */
export interface EventStored { text: string; kind?: EventKind | null; short?: string | null }
/** IT STANDS ON ITS OWN: a kind AND letters are written on it. Its preset was renamed, deleted or reset away (presetkeep.ts), or he set both by hand. Any other follows its preset */
export const standsAlone = (e: EventStored): boolean => !!e.kind && !!normShort(e.short)
/** THE SAME EVENT, the one meaning of it: for two days side by side, and for an event and the one laid over it. The same name as a Save takes it (`defKey`), and the same kind and
 *  letters AS SHOWN, never as stored: a holiday from the Holidays form carries its own kind and one from the event window follows its preset, and "Repeat each day" over the first
 *  stood as three lines in the list, each ✕ taking a part of one holiday (the walk of 1 Jan 27). And both stand on their own, or neither does: his D4971. An old public holiday and a
 *  new PH look alike today; joined, the new preset's next change reached the old one, whatever was mended (D4970). */
export const sameEvent = (defs: EventDef[], a: EventStored, b: EventStored): boolean =>
  !!a.text && defKey(a.text) === defKey(b.text) && standsAlone(a) === standsAlone(b) && shortOf(defs, a.text, a.short) === shortOf(defs, b.text, b.short)
    && (a.kind ?? classifyEvent(defs, a.text)) === (b.kind ?? classifyEvent(defs, b.text))
/** what a day stores on one Event row */
export const dayStored = (d: Day, line: number): EventStored => ({ text: d.events[line] ?? '', kind: dayEventKind(d, line), short: dayEventShort(d, line) })
const sameDay = (defs: EventDef[], line: number, a: Day, b: Day): boolean => sameEvent(defs, dayStored(a, line), dayStored(b, line))

/** THE ONE EVENT ON A CELL, whole: the merged bar over it, else the run of next-door days on that row with the same event
 *  (`sameEvent`) — one line of the list below. Null for an empty cell. `text` and `kind` are that day's own, `kind` its tag and not its preset's. */
export interface EventHere { from: string; to: string; text: string; kind: EventKind | null; short: string | null; band: EventBand | null }
export function eventAt(period: Period, line: number, date: string, defs: EventDef[]): EventHere | null {
  const band = bandAt(period.bands, line, date)
  if (band) return { from: band.from, to: band.to, text: band.text, kind: band.kind ?? null, short: normShort(band.short), band }
  const days = period.days, at = days.findIndex(d => d.date === date), text = days[at]?.events[line] ?? ''
  if (!text) return null
  const kind = dayEventKind(days[at]!, line), short = dayEventShort(days[at]!, line)
  const like = (i: number) => {
    const d = days[i]
    return !!d && sameDay(defs, line, days[at]!, d) && !bandAt(period.bands, line, d.date)
  }
  let a = at, b = at
  while (like(a - 1) && nextDay(days[a - 1]!.date) === days[a]!.date) a--
  while (like(b + 1) && nextDay(days[b]!.date) === days[b + 1]!.date) b++
  return { from: days[a]!.date, to: days[b]!.date, text, kind, short, band: null }
}

export function eventLines(period: Period, rows: number, defs: EventDef[], today: string): EventLine[] {
  const out: EventLine[] = []
  for (const b of period.bands) {
    if (b.line < 0 || b.line >= rows || !b.text) continue
    out.push({ line: b.line, from: b.from, to: b.to, text: b.text, kind: b.kind ?? classifyEvent(defs, b.text), past: b.to < today })
  }
  /* the day words, row by row, each run of next-door days with one event */
  const days = [...period.days].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0))
  for (let line = 0; line < rows; line++) {
    let run: EventLine | null = null, last: Day | null = null
    const close = () => { if (run) out.push(run); run = null }
    for (const d of days) {
      const text = d.events[line] ?? ''
      if (!text || bandAt(period.bands, line, d.date)) { close(); continue }
      if (run && last && sameDay(defs, line, last, d) && nextDay(run.to) === d.date) {
        run.to = d.date
        continue
      }
      close()
      last = d
      run = { line, from: d.date, to: d.date, text, kind: dayEventKind(d, line) ?? classifyEvent(defs, text), past: false }
    }
    close()
  }
  for (const l of out) l.past = l.to < today
  return out.sort((a, b) => (a.from < b.from ? -1 : a.from > b.from ? 1 : a.line - b.line))
}
