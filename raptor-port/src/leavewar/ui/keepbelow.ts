/* THE DURATION ROW AND THE LEAVE BUTTONS STAY PUT WHEN THE NOTE ABOVE THEM COMES, GOES OR CHANGES LENGTH (his D4185, D2031 —
   round 15, step 5; the approved drawing's "Tall window" picture, D4118).

   A bid window stands on the screen's foot and grows upward (bidpicker.css `.bidsheet`, D2030), so a line that appears
   above the Duration row lifts only what is above it — until the window has reached its full height (a phone, the range
   calendar open): from there it cannot grow, its contents scroll inside it, and a new line would push the Duration row
   and the leave under his finger DOWN by its own height. So when the line above the row changes, the window's contents
   are scrolled by exactly what the row moved: the row is back where it was, and what is above it slips up out of sight
   (the drawing: "scrolling the contents up 23 px inside the window"). Nothing is done while the window still has room —
   the row has not moved.

   The row's place is measured from the window's own foot, so dragging the window is no move; his own scroll of the
   window is followed, so it is never undone. */
import { useEffect, useLayoutEffect, useRef, type RefObject } from 'react'

// D2030. Sample the pressed row before the handler changes state. Its foot excludes a
// note inside the leave group. The sheet's own foot follows a dragged window.
export function useKeepRowStill(change: unknown) {
  const held = useRef<{ row: HTMLElement; sheet: HTMLElement; gap: number } | null>(null)
  const seen = useRef(change)
  useLayoutEffect(() => {
    const before = held.current
    held.current = null
    const changed = seen.current !== change
    seen.current = change
    if (!changed || !before?.row.isConnected) return
    const { row, sheet, gap } = before
    const delta = gap - (sheet.getBoundingClientRect().bottom - row.getBoundingClientRect().bottom)
    if (Math.abs(delta) > 0.5) sheet.scrollTop += delta
  })
  return (row: HTMLElement | null) => {
    const sheet = row?.closest<HTMLElement>('.bidsheet')
    held.current = row && sheet
      ? { row, sheet, gap: sheet.getBoundingClientRect().bottom - row.getBoundingClientRect().bottom }
      : null
  }
}

/** `row`: the first row that must not move (the Duration row). `line`: what stands in the line above it ('' for none).
    `across`: the row may leave the window and come back (the event window's presets): its place is kept meanwhile, and read again at every
    press, as what is above it may have moved without this component drawn anew (the calendar's own month, the keys shortening
    the window). A LETTER TYPED IS NO PRESS: what must not move then is the box he types in, so nothing is scrolled and the
    row's place is only read again (D1048, D1412). */
export function useKeepBelowStill(row: RefObject<HTMLElement | null>, line: string, across = false): void {
  const at = useRef<{ line: string; fromFoot: number; away?: boolean } | null>(null)
  const typed = useRef(false)
  const measure = (): { sheet: HTMLElement; fromFoot: number } | null => {
    const el = row.current
    const sheet = el?.closest<HTMLElement>('.bidsheet')
    if (!el || !sheet) return null
    return { sheet, fromFoot: sheet.getBoundingClientRect().bottom - el.getBoundingClientRect().top }
  }
  useLayoutEffect(() => {
    const byTyping = typed.current
    typed.current = false
    const m = measure()
    /* gone with its view: its place is kept, and its coming back is a change whatever the line then says */
    if (!m) { if (across && at.current) at.current.away = true; else at.current = null; return }
    const was = at.current
    let fromFoot = m.fromFoot
    if (!byTyping && was && (was.away || was.line !== line) && Math.abs(fromFoot - was.fromFoot) > 0.5) {
      /* the row stands lower (nearer the foot) by the new line's height, or higher by the one that went: scroll it back */
      m.sheet.scrollTop += was.fromFoot - fromFoot
      fromFoot = measure()?.fromFoot ?? fromFoot
    }
    at.current = { line, fromFoot }
  })
  /* his own scroll of the window moves the row too: followed, so the next change of the line starts from where he left it */
  useEffect(() => {
    const sheet = row.current?.closest<HTMLElement>('.bidsheet')
    if (!sheet) return
    const follow = () => { const m = measure(); if (m && at.current) at.current.fromFoot = m.fromFoot }
    /* each before the press's or the letter's own handler: a press reads the place, and ends a letter that drew nothing anew */
    const press = () => { typed.current = false; follow() }
    const typing = () => { typed.current = true }
    sheet.addEventListener('scroll', follow, { passive: true })
    if (across) { sheet.addEventListener('click', press, true); sheet.addEventListener('input', typing, true) }
    return () => { sheet.removeEventListener('scroll', follow); sheet.removeEventListener('click', press, true); sheet.removeEventListener('input', typing, true) }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the window's own element, there for the window's life
  }, [])
}
