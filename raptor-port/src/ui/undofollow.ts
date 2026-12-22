/* AN OPEN WINDOW FOLLOWS HIS OWN UNDO OR REDO (his D4359, 22 Dec 26 — "wouldnt it make sense to just show the user what this
   window is undid to?"). What such a window needs to know: that the change behind it was his Undo or Redo, and no one
   else's. The input's window (ui/InputWindow.tsx) is the first to read it. */
import { useSyncExternalStore } from 'react'
import { restoreMark, subscribeUndo } from '../undo'

/** How many Undos and Redos have gone through; the component is drawn again at each. Risen since a window last looked at its
 *  record, what changed there is his own (undo/timeline.ts restoreMark). */
export function useUndoMark(): number { return useSyncExternalStore(subscribeUndo, restoreMark) }

/* WHAT THE UNDO'S NOTE ADDS (his D4359 — "the Undo note saying so"; state/undo-wire.ts undoNoteReplaced puts it there): one
   sentence for each part of the window whose words or pick went, by the part's key (ui/inputedit.tsx WIN_FIELDS; the start
   and the end are one part, 'dates'), and one naming who is back. PLACEHOLDER WORDS, all here, until their wording review. */
const REPLACED: Record<string, string> = {
  remarks: 'The remark you typed was replaced.',
  title: 'The title you typed was replaced.',
  type: 'The kind you picked was replaced.',
  dates: 'The dates you picked were replaced.',
  hours: 'The hours you picked were replaced.',
  till: 'Your till-date tick was replaced.',
  sans: 'Your Fly / OFT / AMT ticks were replaced.',
  docs: 'The documents you changed were replaced.',
  to: 'The “To” you typed was replaced.',
  goes: 'The “Goes to” you picked was replaced.',
  people: 'The people you picked were replaced.',
}
/** The sentences for the parts replaced, then for the men back on it, by callsign. */
export function replacedSays(parts: readonly string[], back: readonly string[]): string[] {
  const says = parts.map(k => REPLACED[k]!)
  if (back.length) says.push(`${[back.slice(0, -1).join(', '), back.at(-1)].filter(Boolean).join(' and ')} ${back.length > 1 ? 'are' : 'is'} back on it.`)
  return says
}
