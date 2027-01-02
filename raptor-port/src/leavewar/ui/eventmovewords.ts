/* WHAT THE CARD AT "MOVE…" SAYS (his D4993, D4994): the move and the event by its saved name, then every part of it that is not saved, however many, by what Save would write; and,
   where "Save and move" cannot be offered, why. The words are docs/mock/2027-01-02-event-window-move-card-2/words.md, shown to him and read by a fresh Opus: none changes here alone. */

/** a day tapped, or one "Save and move" would start from, that another event holds: one sentence for both */
export const DAYS_TAKEN = 'Those days already carry an event on this line.'

/** the parts of the event that are not saved */
export interface EventUnsaved {
  /** another name, its capitals alone included; or emptied, with no preset to name it */
  name: 'new' | 'emptied' | null
  /** the kind that would take effect, a preset's too */
  kind: boolean
  /** a preset or "Other…" pressed, with name and kind as before */
  pick: boolean
  /** letters he typed himself */
  letters: boolean
  /** the dates: now one, or several; or, the dates as before, the button that changes their shape ("One merged bar", "Repeat each day", "This day") */
  days: 'day' | 'days' | { button: string } | null
}

const listed = (all: readonly string[]): string => (all.length < 2 ? all.join('') : `${all.slice(0, -1).join(', ')} and ${all[all.length - 1]!}`)

export function moveAskWords(saved: string, u: EventUnsaved, repeats: boolean): { question: string; unsaved: string } {
  const fresh = [u.name === 'new' ? 'name' : '', u.kind ? 'kind' : '', u.letters ? 'On grid letters' : '', typeof u.days === 'string' ? u.days : ''].filter(Boolean)
  /* ("the new" said once for all that are new; what has no "new" comes first) */
  const other = [u.name === 'emptied' ? 'your change to the name' : '', u.pick ? 'your pick under Presets' : '', u.days && typeof u.days === 'object' ? `“${u.days.button}”` : ''].filter(Boolean)
  const line = listed(fresh.length ? [...other, `the new ${listed(fresh)}`] : other), many = other.length + fresh.length > 1 || u.letters || u.days === 'days'
  return {
    question: `Move ${saved.trim() ? `“${saved}”` : 'this event'} ${repeats ? 'without' : 'with or without'} your changes?`,
    unsaved: `${line.charAt(0).toUpperCase()}${line.slice(1)} ${many ? 'aren’t' : 'isn’t'} saved yet.${repeats ? ' Once saved, the event repeats each day and can’t be moved in one go.' : ''}`,
  }
}
