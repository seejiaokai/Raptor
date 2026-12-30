/* THE CALENDAR OF "Pick dates…" STAYS STILL WHILE IT IS OPEN (his D4794, 30 Dec 26; "A control tapped repeatedly must not move", docs/guide-full.md).
   A first date tapped makes the list under it shorter. The page was then shorter than he had scrolled it, the browser brought everything down the screen, and
   another date stood under his finger: 19 Jan tapped twice picked 5 Jan. From its opening to its closing only his own scroll moves it. TWO THINGS MOVED IT:
   - WHAT IS UNDER IT, GROWN SHORTER. So the length from the calendar's top down is kept at the greatest it has had since it opened, as empty space: on a phone,
     where the whole page scrolls, the card stays as tall; on a PC, where the list has a box of its own in a card fitted to the screen, that box goes on
     scrolling as far (approvals.css, `.appr-pickpop::after`).
   - WHAT IS ABOVE IT, GROWN TALLER OR SHORTER: the chips on one row fewer, "+n pending in …" come or gone, the "Not saved" band. Shorter is made up by empty
     space above the calendar, so the chips stand too; taller takes that space first, and the rest is scrolled away.
   Asked once at each drawing of the page and at a resize (the band says itself so: ui/Shell.tsx), never on a scroll (docs/performance.md Part 1). A phone turned,
   or a window made wider or narrower, lays everything afresh: the calendar stands where the page then puts it, and is held from there.
   IT LETS GO IN THE VERY DRAWING THAT TAKES THE CALENDAR AWAY, so the page moves once; what comes under his finger then is guarded in apprmotion.ts. */
import { useEffectEvent, useLayoutEffect, useRef, type RefObject } from 'react'

/** `top`: where it stands in the page, and in the list's box on a PC, so that his own scroll changes nothing of it. `below`: the length kept from there down.
 *  `gap`: the empty space put above it. `wide`: the window's width that was measured at */
interface Held { top: number; below: number; gap: number; wide: number }

export function useCalendarStays(up: boolean, pc: boolean, pop: RefObject<HTMLElement | null>, box: RefObject<HTMLElement | null>): void {
  const held = useRef<Held | null>(null)
  const stay = useEffectEvent(() => {
    const cal = pop.current, sc = box.current, card = cal?.closest<HTMLElement>('.appr-card')
    if (!up || !cal || !sc || !card) return
    /* (another page of the app is in front, and this one, kept behind it, is laid out nowhere: a change made there must not scroll that page) */
    const r = cal.getBoundingClientRect(), now = r.top
    if (!r.width) return
    const was = held.current, same = was?.wide === window.innerWidth
    const inPage = now + window.scrollY + (pc ? sc.scrollTop : 0)
    /* how far what is above has pushed it down; under a pixel is the browser's rounding */
    const by = was && same && Math.abs(inPage - was.top) >= 0.5 ? inPage - was.top : 0
    const old = was?.gap ?? 0, gap = same ? Math.max(0, old - by) : 0, scroll = by - (old - gap)
    const top = now - (old - gap), last = sc.lastElementChild!
    const all = card.getBoundingClientRect(), kept = parseFloat(card.style.minHeight || '0')
    /* (a card no taller than it is held to says nothing of its list) */
    const foot = pc ? last.getBoundingClientRect().bottom + parseFloat(getComputedStyle(sc).paddingBottom || '0') : all.height > kept + 0.5 ? all.bottom : now
    const below = Math.max(was?.below ?? 0, foot - now)
    held.current = { top: was && same && !by ? was.top : inPage - (old - gap), below, gap, wide: window.innerWidth }
    if (gap !== old) cal.style.setProperty('--appr-gap', `${gap}px`)
    if (pc) cal.style.setProperty('--appr-below', `${below}px`)
    else card.style.minHeight = `${top - all.top + below}px`
    if (!same || Math.abs(scroll) < 0.5) return
    if (pc) sc.scrollTop += scroll
    else window.scrollBy({ top: scroll, behavior: 'instant' })
  })
  useLayoutEffect(() => {
    if (!up) return
    const cal = pop.current, card = cal?.closest<HTMLElement>('.appr-card')
    window.addEventListener('resize', stay)
    return () => {
      window.removeEventListener('resize', stay)
      held.current = null
      card?.style.removeProperty('min-height')
      for (const v of ['--appr-gap', '--appr-below']) cal?.style.removeProperty(v)
    }
  }, [up, pc, pop, box])
  useLayoutEffect(() => { stay() })
}
