/* THE EVENT WINDOW'S FOOT: WHAT ITS STYLE CANNOT ASK (his D4747). Save, Move… and Delete are held at the window's foot by the style alone, and what is
   said hangs above them, taking no room in the window (eventsheet.css `.evfoot`), so nothing moves as words come or go. The window is scrolled by
   script for one thing only, the box being typed in (`bring`, below).
   Four things only the window itself knows are measured here and written as style values, never worked out from the screen, whose size says nothing of
   a window held shorter by the keys or by "Not saved" (the Holidays form's lesson, ui/HolidaysPanel.tsx, 29 Dec 26):
   - `--bar`, the room the browser keeps beside the contents for a scroll bar; 0 where bars float, as on a phone;
   - `--left`, the room between the title strip and the buttons, which says how much may be said before it scrolls inside itself;
   - `--room`, the tallest the words have been while this window is open: it only grows, so a date that takes the words away moves nothing;
   - `--foot`, the buttons and the words together, so a box or a date Tab reaches is brought clear of them (the calendar brings its own cursor: ui/sight.ts).
   HARDLY ANY ROOM (`data-loose`): on a phone on its side with the keys up a box and the buttons do not both fit. The box being typed in must stay in
   sight (D4747, D1048), so the buttons are let go and stand at the end of the form, a swipe below. No message changes `--left`, so none ever lets them go. */
import { useLayoutEffect, useRef, type RefObject } from 'react'
import { isTypingBox, keyboardUp } from '../../ui/kbscroll'

/** under this between the title strip and the buttons, they are not held: a box (44) and one line of what is said (30) */
export const LEAST_LEFT = 74

/** `said`: the box the words stand in, inside the foot. `now`: what it says. `refused`: why Save did not save is among it, its last line. `shown`: the event's
    own view is the one drawn, not its presets */
export function useEventFoot(said: RefObject<HTMLElement | null>, now: string, refused: boolean, shown: boolean): void {
  const tallest = useRef(0)
  const fitted = useRef(() => {})
  const high = useRef('')
  const atEnd = useRef(refused)
  useLayoutEffect(() => { atEnd.current = refused })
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
      /* the window made shorter, taller or narrower under a refusal: it stays in sight. What the box holds is asked too: already at its tallest, it is
         no taller for the line more that narrower words take (a blind read, 31 Dec 26) */
      const tall = `${s.clientHeight} ${s.scrollHeight}`
      if (tall !== high.current) { high.current = tall; if (atEnd.current) s.scrollTop = s.scrollHeight }
    }
    fit()   // before the first paint
    fitted.current = fit
    const ro = new ResizeObserver(fit)
    for (const n of [s, foot, head, win]) ro.observe(n)
    /* THE BOX HE TYPES IN STAYS IN SIGHT (his D4747, D1048), the one thing the window is scrolled for: with little room above the keys the words came over
       Name as "PH" was typed in it, and a box tapped while half under the title strip stayed there (the walk, 31 Dec 26). Asked only as he types and as the keys
       make the window shorter, never as a date or a preset is pressed: his own swipe is not taken back and nothing slides from under a finger (D2030) */
    const bring = () => {
      const a = document.activeElement
      if (!isTypingBox(a) || !win.contains(a)) return
      const b = a.getBoundingClientRect(), top = head.getBoundingClientRect().bottom
      const end = Math.min((s.offsetHeight ? s : foot).getBoundingClientRect().top, win.getBoundingClientRect().bottom)
      if (b.top >= top && b.bottom <= end) return
      const aim = top + Math.max(0, Math.min(10, (end - top - b.height) / 2))
      win.scrollTop += b.top < top ? b.top - aim : Math.min(b.bottom - end + 10, b.top - aim)
    }
    let frame = 0, tall = win.clientHeight
    const typed = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(bring) }   // once the words the letter brings are drawn, before the paint
    const shorter = new ResizeObserver(() => { const was = tall; tall = win.clientHeight; if (tall < was && keyboardUp(window.visualViewport)) bring() })
    shorter.observe(win)
    win.addEventListener('input', typed)
    /* a tap on the words is theirs: the iPhone's engine gives a tap where nothing listens to the nearest thing that can be pressed, and the blank top of the
       words picked the date behind them (the walk, 31 Dec 26). A near miss within some 6px of a button still presses it, the browsers' own help, as anywhere */
    const stay = () => {}
    foot.addEventListener('click', stay)
    return () => {
      ro.disconnect(); shorter.disconnect(); cancelAnimationFrame(frame); fitted.current = () => {}; win.removeAttribute('data-loose')
      win.removeEventListener('input', typed); foot.removeEventListener('click', stay)
    }
  }, [said, shown])
  /* WHAT IS SAID ANEW IS IN SIGHT before the paint, whatever was swiped. The order never changes: the amber line (another Event row, his D4950), the green words, the refusal,
     the buttons (his D4747, with no exception for a window of little room). So where they do not all fit, a refusal shows by the box standing at its end, just above
     the buttons; with none, they show from their first line. The box may stay just as tall while its words change, which no observer tells. `shown` too: back from its presets the
     event's view is drawn anew, its words' box at its first line */
  useLayoutEffect(() => { fitted.current(); const s = said.current; if (s) s.scrollTop = refused ? s.scrollHeight : 0 }, [said, now, refused, shown])
}
