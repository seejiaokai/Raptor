/* THE CALENDAR OF "Pick dates…" STAYS STILL WHILE IT IS OPEN (his D4794, 30 Dec 26; "A control tapped repeatedly must not move", docs/guide-full.md).
   A first date tapped makes the list under it shorter. The page was then shorter than he had scrolled it, the browser brought everything down the screen, and
   another date stood under his finger: 19 Jan tapped twice picked 5 Jan. From its opening to its closing only his own scroll moves it.
   IT WAS HELD BY SUMS, ONE FOR EACH THING KNOWN TO MOVE IT (what is under it grown shorter, what is over it taller), and each round met another: the window
   made taller, the list's box scrolled sideways as its wide table went, a tall window with nothing to scroll. NOW TWO THINGS HOLD IT, and neither asks what happened:
   1. A BROWSER BRINGS A PAGE DOWN OR ACROSS THE SCREEN ONLY WHERE IT IS SCROLLED FURTHER THAN IT NOW CAN BE. So while the calendar is up, what it stands
      in can always be scrolled till the calendar is out of sight: a screen's length is kept under it, and a screen's width beside it where the box scrolls
      sideways (approvals.css, `[data-room]`). Then the browser can do that only when the calendar is already out of sight, and leaves it there,
      whatever grew shorter or narrower and however the window grew: the stylesheet's own sum follows the window, so there is no moment to miss.
      Said for each way only once the page scrolls that way, or must (`room`): a short list on a tall screen gets no scroll bar it did not have.
   2. WHERE THE PAGE LAYS IT IS LOOKED AT as the page is drawn and at a resize (the "Not saved" band says itself so: ui/Shell.tsx), never on a scroll
      (docs/performance.md Part 1). Laid higher (the chips on one row fewer, "+n pending in …" gone), the difference is put above it as empty space, so the
      chips stand too; laid lower, that space is taken back first and the rest is scrolled away, for which (1) always leaves room.
   A phone turned, or a window made wider or narrower, lays everything afresh: the calendar stands where the page then puts it, and is held from there.
   IT LETS GO IN THE VERY DRAWING THAT TAKES THE CALENDAR AWAY, so the page moves once; the lines that then come up are the list's own to guard (apprmotion.ts). */
import { useEffectEvent, useLayoutEffect, useRef, type RefObject } from 'react'

/** `top`: where it stands in the page, and in the list's box on a PC, so that his own scroll changes nothing of it. `gap`: the empty space put above it.
 *  `wide`: the window's width that was measured at */
interface Held { top: number; gap: number; wide: number }

export function useCalendarStays(up: boolean, pc: boolean, pop: RefObject<HTMLElement | null>, box: RefObject<HTMLElement | null>): void {
  const held = useRef<Held | null>(null)
  const stay = useEffectEvent(() => {
    const cal = pop.current, sc = box.current
    if (!up || !cal || !sc) return
    /* (another page of the app is in front, and this one, kept behind it, is laid out nowhere: a change made there must not scroll that page) */
    const r = cal.getBoundingClientRect()
    if (!r.width) return
    const was = held.current, same = was?.wide === window.innerWidth
    if (!same) cal.removeAttribute('data-room')
    const inPage = r.top + window.scrollY + (pc ? sc.scrollTop : 0)
    /* how far what is above has pushed it down; under a pixel is the browser's rounding */
    const by = was && same && Math.abs(inPage - was.top) >= 0.5 ? inPage - was.top : 0
    const old = was?.gap ?? 0, gap = same ? Math.max(0, old - by) : 0, scroll = same ? by - (old - gap) : 0
    held.current = { top: was && same && !by ? was.top : inPage - (old - gap), gap, wide: window.innerWidth }
    if (gap !== old) cal.style.setProperty('--appr-gap', `${gap}px`)
    /* which ways it scrolls: once said, the room itself keeps it so till the calendar goes */
    const all = pc ? sc : document.documentElement, had = cal.getAttribute('data-room') ?? ''
    const room = (had.includes('y') || scroll >= 0.5 || all.scrollHeight > all.clientHeight + 1 ? 'y' : '') + (pc && (had.includes('x') || all.scrollWidth > all.clientWidth + 1) ? 'x' : '')
    if (room !== had) cal.setAttribute('data-room', room)
    if (Math.abs(scroll) < 0.5) return
    if (pc) sc.scrollTop += scroll
    else window.scrollBy({ top: scroll, behavior: 'instant' })
  })
  useLayoutEffect(() => {
    if (!up) return
    const cal = pop.current
    window.addEventListener('resize', stay)
    return () => {
      window.removeEventListener('resize', stay)
      held.current = null
      cal?.style.removeProperty('--appr-gap')
      cal?.removeAttribute('data-room')
    }
  }, [up, pc, pop, box])
  useLayoutEffect(() => { stay() })
}
