/* AN OPEN WINDOW FOLLOWS HIS OWN UNDO OR REDO (his D4359, 22 Dec 26 — "wouldnt it make sense to just show the user what this
   window is undid to?"). What such a window needs to know: that the change behind it was his Undo or Redo, and no one
   else's. The input's window (ui/InputWindow.tsx) is the first to read it. */
import { useSyncExternalStore } from 'react'
import { restoreMark, subscribeUndo } from '../undo'

/** How many Undos and Redos have gone through; the component is drawn again at each. Risen since a window last looked at its
 *  record, what changed there is his own (undo/timeline.ts restoreMark). */
export function useUndoMark(): number { return useSyncExternalStore(subscribeUndo, restoreMark) }

/* WHAT THE UNDO'S NOTE ADDS (his D4359 — "the Undo note saying so"; state/undo-wire.ts undoNoteReplaced puts it there), its
   words all here, as reviewed on 22 Dec 26. THE PEOPLE FIRST: what he typed may now stand on somebody else's input. Then ONE
   sentence for every part that was replaced: "your change to", since "typed" and "picked" are untrue of a box he
   emptied. Each part by the window's own label, in the window's order from the top (ui/InputWindow.tsx; the keys are
   ui/inputedit.tsx WIN_FIELDS's, the start and the end one part, 'dates'). WIN_FIELDS has its own words for the same parts, for
   the box that asks which of two values to keep: a part added or renamed is changed in both. */
const PARTS: readonly (readonly [string, string])[] = [
  ['type', 'Type'], ['title', 'Title'], ['to', '“To”'], ['goes', '“Goes to”'], ['sans', 'Availability'], ['hours', 'Duration'],
  ['docs', 'Document'], ['remarks', 'Remarks'], ['till', 'the till-date tick'], ['dates', 'Dates'],
]
const joined = (l: readonly string[]): string => (l.length > 1 ? `${l.slice(0, -1).join(', ')} and ${l.at(-1)}` : l.join(''))
/* more than three names: the first three and how many more — the window shows the rest */
const named = (l: readonly string[]): string => joined(l.length > 3 ? [...l.slice(0, 3), `${l.length - 3} more`] : l)
const are = (l: readonly string[]): string => `${named(l)} ${l.length > 1 ? 'are' : 'is'}`
/** The Undo's note's extra sentences: `parts` of his that were replaced; the callsigns the window showed just `before`, and
 *  those it shows `now`. ("Again" and "back" hold for a Redo too: they were on it before the Undo.) */
export function replacedSays(parts: readonly string[], before: readonly string[], now: readonly string[]): string[] {
  const was = new Set(before), is = new Set(now), his = new Set(parts), says: string[] = []
  const back = now.filter(p => !was.has(p)), off = before.filter(p => !is.has(p))
  if (back.length && off.length) says.push(back.length === now.length ? `This input is for ${named(back)} again, not ${named(off)}.` : `${are(back)} back on this input. ${are(off)} off it.`)
  else if (back.length) says.push(`${are(back)} back on this input.`)
  else if (off.length) says.push(`${are(off)} off this input.`)
  const what = PARTS.filter(([k]) => his.has(k)).map(([, label]) => label)
  if (what.length) says.push(`Your change${what.length > 1 ? 's' : ''} to ${joined(what)} ${what.length > 1 ? 'were' : 'was'} replaced.`)
  return says
}
