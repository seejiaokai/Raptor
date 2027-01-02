/* A PRESET'S NAME GOES, ITS EVENTS STAY WHAT THEY WERE (his D4970, 1 Jan 27).

   An event saved under a preset's own name carries neither a kind nor letters: both are looked up by its name each time it is read (`classifyEvent`,
   `shortOf`). So PH renamed "Holiday" took the public holiday off every day called PH, in every year, with no word, and charged a man's local leave there;
   "Off day" renamed printed OD, the code for overseas duty. So the change of presets itself writes on those events what they were.

   Read by NAME, as the two lookups are, never by which row of the list was touched:
   - a name that is no longer a preset's (renamed, deleted, reset away): its events take the kind it had and the letters they printed, each where they carry none
     of their own. Always, though the letters would come out the same today: left unwritten, they were looked up by name still, and a new preset of the old name
     changed them at its next change of letters (the plan's second reader, 1 Jan 27).
   - any other name, a new preset's or one a preset had and has, whatever its kind, letters or capitals: nothing is written. What was left by an older preset
     carries both by now; every other event of that name follows the preset, a note too, as it always has (D4744, D4832). */
import { classifyEvent, defKey, normShort, shortOf, type EventDef, type EventKind } from './eventdefs'
import { dayEventKind, dayEventShort, writeDayEvent, type Period } from './period'

/** What writes it, one period at a time; null where no name went. A period with no such event comes back the very same. */
export function keepsEvents(was: EventDef[], now: EventDef[]): ((p: Period) => Period) | null {
  const after = new Set(now.map(d => defKey(d.name))), gone = new Set(was.map(d => defKey(d.name)).filter(k => !after.has(k)))
  if (!gone.size) return null
  const keep = (text: string, kind: EventKind | null, own: string | null): { kind: EventKind; short: string | null } | null => {
    if (!gone.has(defKey(text))) return null
    const is = kind ?? classifyEvent(was, text)!, short = own ?? normShort(shortOf(was, text))
    return is === kind && short === own ? null : { kind: is, short }
  }
  return p => {
    let touched = false
    const bands = p.bands.map(b => {
      const k = keep(b.text, b.kind ?? null, normShort(b.short))
      if (!k) return b
      touched = true
      return { ...b, kind: k.kind, ...(k.short ? { short: k.short } : {}) }
    })
    const days = p.days.map(d => d.events.reduce((out, text, line) => {
      const k = keep(text, dayEventKind(d, line), dayEventShort(d, line))
      if (!k) return out
      touched = true
      return writeDayEvent(out, line, text, k.kind, k.short)
    }, d))
    return touched ? { ...p, bands, days } : p
  }
}
