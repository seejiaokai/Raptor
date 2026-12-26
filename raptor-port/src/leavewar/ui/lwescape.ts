/* HOW ANYTHING ON THE LEAVE WAR ANSWERS ESCAPE (D2112, D4258; round 15's redesign, 22 Dec 26): it joins the app's one list
   (ui/sheetfocus.ts), never a listener of its own. What is the Leave War's alone is here, once: its page stays mounted behind
   another tab. */
import { escCloses, useStands } from '../../ui/sheetfocus'

const shown = (): boolean => { const p = document.getElementById('page-leavewar'); return !p || p.classList.contains('on') }
type More = NonNullable<Parameters<typeof escCloses>[3]>
export const lwEscCloses = (box: () => HTMLElement | null, close: () => void, from: HTMLElement | null = null, more: More = {}): (() => void) =>
  escCloses(box, close, from, { shown, ...more })
/** …and what a component draws: with its shade, it keeps Tab and gives the keys back (ui/sheetfocus.ts useStands) */
export const useLwStands = (box: Parameters<typeof useStands>[0], open: unknown, close: () => void): void => useStands(box, open, close, { shown })
