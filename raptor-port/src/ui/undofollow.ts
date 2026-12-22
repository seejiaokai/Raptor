/* AN OPEN WINDOW FOLLOWS HIS OWN UNDO OR REDO (his D4359, 22 Dec 26 — "wouldnt it make sense to just show the user what this
   window is undid to?"). What such a window needs to know: that the change behind it was his Undo or Redo, and no one
   else's. The input's window (ui/InputWindow.tsx) is the first to read it. */
import { useSyncExternalStore } from 'react'
import { restoreMark, subscribeUndo } from '../undo'

/** How many Undos and Redos have gone through; the component is drawn again at each. Risen since a window last looked at its
 *  record, what changed there is his own (undo/timeline.ts restoreMark). */
export function useUndoMark(): number { return useSyncExternalStore(subscribeUndo, restoreMark) }
