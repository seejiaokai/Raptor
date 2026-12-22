/* HOW ANYTHING ON THE LEAVE WAR ANSWERS ESCAPE (D2112, D4258; round 15's redesign, 22 Dec 26): it joins the app's one list
   (ui/sheetfocus.ts), never a listener of its own. What is the Leave War's alone is here, once: its page stays mounted behind
   another tab, and a question standing over it answers first. */
import { escCloses, layerOf, nextTurn, questionStands, subscribeEscOrder } from '../../ui/sheetfocus'

const shown = (): boolean => { const p = document.getElementById('page-leavewar'); return !p || p.classList.contains('on') }
type More = NonNullable<Parameters<typeof escCloses>[3]>
export const lwEscCloses = (box: () => HTMLElement | null, close: () => void, from: HTMLElement | null = null, more: More = {}): (() => void) =>
  escCloses(box, close, from, { shown, waits: questionStands, ...more })
/** The same for a small thing drawn on the war's PAGE itself: the Legend, the red list, the grade list, an event's box, a figure's
    working, a name's qualifications. Its own layer is under every window, so one opened over a window stood behind it while Escape
    closed it first (row 14): it takes its layer from the list, and the shade drawn just before it with it. Written on the box, never
    through a repaint: two of them belong to the year grid (performance.md, section E). */
export function lwPopCloses(box: () => HTMLElement | null, close: () => void, from: HTMLElement | null = null): () => void {
  const at = nextTurn()
  const draw = () => {
    const b = box(), z = layerOf(at), shade = b?.previousElementSibling
    if (b) b.style.zIndex = z ? String(z) : ''
    if (shade instanceof HTMLElement && shade.matches('.umscrim')) shade.style.zIndex = z ? String(z) : ''
  }
  const quiet = subscribeEscOrder(draw), off = lwEscCloses(box, close, from, { at, pops: true })
  return () => { quiet(); off() }
}
