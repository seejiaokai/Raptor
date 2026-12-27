/* A THING DRAWN ON THE PAGE, HUNG FROM ITS BUTTON (chat 530, 23 Dec 26; his D2112).
   A number written on a menu counts only inside the outermost box round it that has a layer of its own (ui/layers.ts). A menu that hangs
   in a GROUND (the Scheduler Board, a full-screen page) can never be raised over a window by raising that ground, so it is drawn on the
   page instead, where its number is the page's, and placed by its button. This is the one placing for such a thing: fixed, where `where`
   says for the button's place now, and again whenever the button can have moved (a scroll of any box, a resize, a phone's keys coming or
   going: ui/vvfollow.ts). It ends itself the first time either is found gone. */
import { followVisible } from './vvfollow'

export type Where = (button: DOMRect, box: HTMLElement) => { left: number; top: number }
/** under the button, from its left edge; from its right edge where that would pass the screen's side (and back, should neither fit) */
export const under = (gap = 6, clear = 4): Where => (r, box) => {
  const w = box.offsetWidth
  let left = r.left
  if (left + w > window.innerWidth - clear && r.right - w >= clear) left = r.right - w
  return { left, top: r.bottom + gap }
}
/** under the button, from its right edge */
export const underRight = (gap = 6, clear = 4): Where => (r, box) => ({ left: Math.max(clear, r.right - box.offsetWidth), top: r.bottom + gap })
/** TAB PAST ITS END LEAVES IT AS ESCAPE DOES (the board's small menus' own rule, sheetfocus.ts menuKeys): a thing drawn on the page stands at
    the page's end, so the stop after its last would be out of the page. `stops`: what Tab stops on in it, in order. True when it closed. */
export function tabEnds(e: { key: string; shiftKey: boolean; altKey: boolean; ctrlKey: boolean; metaKey: boolean; preventDefault: () => void }, stops: HTMLElement[], close: () => void): boolean {
  if (e.key !== 'Tab' || e.altKey || e.ctrlKey || e.metaKey || !stops.length) return false
  if (document.activeElement !== (e.shiftKey ? stops[0] : stops[stops.length - 1])) return false
  e.preventDefault()
  close()
  return true
}
/** `box` is a child of the page with `position: fixed`; returns the way to stop */
export function hang(box: HTMLElement, button: HTMLElement, where: Where = under()): () => void {
  let stop = (): void => {}
  const place = (): void => {
    if (!box.isConnected || !button.isConnected) { off(); return }
    const at = where(button.getBoundingClientRect(), box)
    const left = Math.round(at.left) + 'px', top = Math.round(at.top) + 'px'
    // eslint-disable-next-line react-doctor/no-unthrottled-scroll-mutation -- the menu must stand by its button on every scroll, as the button moves; the browser sends a scroll event at most once a frame, and nothing is written while its place stands
    if (box.style.left !== left) box.style.left = left
    if (box.style.top !== top) box.style.top = top
  }
  const off = (): void => { stop(); document.removeEventListener('scroll', place, true); window.removeEventListener('resize', place) }
  stop = followVisible(place)
  document.addEventListener('scroll', place, true)
  window.addEventListener('resize', place)
  return off
}
