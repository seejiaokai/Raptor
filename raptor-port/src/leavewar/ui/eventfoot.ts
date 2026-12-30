/* THE EVENT WINDOW'S FOOT: WHAT ITS STYLE CANNOT ASK (his D4747). Save, Move… and Delete are held at the window's foot by the style alone, and what is
   said hangs above them, taking no room in the window (eventsheet.css `.evfoot`), so no script scrolls the window and nothing moves as words come or go.
   Four things only the window itself knows are measured here and written as style values, never worked out from the screen, whose size says nothing of
   a window held shorter by the keys or by "Not saved" (the Holidays form's lesson, ui/HolidaysPanel.tsx, 29 Dec 26):
   - `--bar`, the room the browser keeps beside the contents for a scroll bar; 0 where bars float, as on a phone;
   - `--left`, the room between the title strip and the buttons, which says how much may be said before it scrolls inside itself (`data-tight`);
   - `--room`, the tallest the words have been while this window is open: it only grows, so a date that takes the words away moves nothing;
   - `--foot`, the buttons and the words together, so a box or a date the keys reach is brought clear of them.
   HARDLY ANY ROOM (`data-loose`): on a phone on its side with the keys up a box and the buttons do not both fit. The box being typed in must stay in
   sight (D4747, D1048), so the buttons are let go and stand at the end of the form, a swipe below. No message changes `--left`, so none ever lets them go. */
import { useLayoutEffect, useRef, type RefObject } from 'react'

/** under this between the title strip and the buttons, they are not held: a box (44) and one line of what is said (30) */
export const LEAST_LEFT = 74

/** `said`: the box the words stand in, inside the foot. `now`: what it says. `shown`: the event's own view is the one drawn, not its presets */
export function useEventFoot(said: RefObject<HTMLElement | null>, now: string, shown: boolean): void {
  const tallest = useRef(0)
  const fitted = useRef(() => {})
  useLayoutEffect(() => {
    const s = said.current
    const foot = s?.parentElement
    const win = s?.closest<HTMLElement>('.bidsheet')
    const head = win?.querySelector<HTMLElement>('.bidsheet-hd')
    if (!shown || !s || !foot || !win || !head || typeof ResizeObserver === 'undefined') return
    const put = (k: string, px: number) => { const v = `${px}px`; if (win.style.getPropertyValue(k) !== v) win.style.setProperty(k, v) }
    const fit = () => {
      put('--bar', win.offsetWidth - win.clientWidth - 2 * win.clientLeft)
      if (win.clientHeight) {
        const left = Math.max(0, win.clientHeight - head.offsetHeight - foot.offsetHeight)
        put('--left', left)
        win.toggleAttribute('data-loose', left < LEAST_LEFT)
      }
      if (s.offsetHeight > tallest.current) tallest.current = s.offsetHeight
      put('--room', tallest.current)
      put('--foot', foot.offsetHeight + s.offsetHeight)
      s.toggleAttribute('data-tight', s.scrollHeight > s.clientHeight + 1)
    }
    fit()   // before the first paint
    fitted.current = fit
    const ro = new ResizeObserver(fit)
    for (const n of [s, foot, head, win]) ro.observe(n)
    return () => { ro.disconnect(); fitted.current = () => {}; win.removeAttribute('data-loose') }
  }, [said, shown])
  /* said anew, it is shown from its first line, before the paint: the box may stay just as tall while its words change, which no observer tells */
  useLayoutEffect(() => { fitted.current(); if (said.current) said.current.scrollTop = 0 }, [said, now])
}
