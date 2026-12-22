/* AN ARMED SEAT IN THE APP'S ONE ESCAPE LIST (ui/sheetfocus.ts; round 15's plan read, H5, 22 Dec 26): Escape puts it down in its turn,
   after what opened since and before what was already up. It was put down by the schedule's own key handler, which never said so: with
   the Calendar up one press did both. It joins and leaves at the store's own signal, which every arming and disarming sends (state/view.ts paintArm), so it
   takes its place the moment the seat is picked. Loaded with the schedule's key handler (ui/textedit.ts). */
import { ARM, CURPAGE, disarmSlot } from '../state/view'
import { notify, subscribe } from '../state/store'
import { escCloses } from './sheetfocus'

let held: unknown = null, off: (() => void) | null = null
/* the armed place itself; where it is not drawn (a folded section), its page */
const place = (): HTMLElement | null => {
  if (!ARM || CURPAGE !== 'editsched') return null
  return [...document.querySelectorAll<HTMLElement>('.armed')].find(n => !n.closest('[hidden], .page:not(.on)')) ?? document.body
}
function armEscape(): void {
  if (held === ARM) return
  held = ARM
  off?.(); off = null
  /* no keys are its own: a box he has typed in is asked first, wherever it is */
  if (ARM) off = escCloses(place, () => { disarmSlot(); notify() }, null, { keysIn: () => false })
}
subscribe(armEscape)
