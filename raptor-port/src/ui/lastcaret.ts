/* THE BOX HE TYPED OR PICKED IN LAST — where "Keep editing" puts the caret back (his D3413 142 A; the G1-2 brief's Fable
   check F2). By the time a door is pressed the box is no longer the focused one: to reach the squadron menu's row he
   first pressed the menu's button, and on a desktop that press took the keys. So the box is kept as he works in it — the
   shape of ui/lastpress.ts: one listener for the app, taking each typed or picked value as it lands (`input`, `change`)
   and the caret's place each time the box is left (`focusout`). Read only when a question about lost typing is answered. */
let last: { box: HTMLElement; start: number | null; end: number | null } | null = null
const TYPED = 'input, textarea, select, [contenteditable]:not([contenteditable="false"])'
/* (a box whose kind has no caret — a check box, a date, a number — answers selectionStart with null or an error) */
function caretOf(el: HTMLElement): { start: number | null; end: number | null } {
  try {
    const t = el as HTMLInputElement
    return typeof t.selectionStart === 'number' ? { start: t.selectionStart, end: t.selectionEnd } : { start: null, end: null }
  } catch { return { start: null, end: null } }
}
function note(e: Event) {
  const t = e.target as HTMLElement | null
  if (!t || typeof t.matches !== 'function' || !t.matches(TYPED)) return
  /* A BOX THAT IS NOT DRAWN IS NEVER KEPT: a file picked by a Document button lands in the app's own hidden file box
     (InputWindow.tsx DocField), which has no size and takes no keys. Kept, "Keep editing" took it for a box out of view:
     the page jumped about 520 pixels and the keys went to nobody (walk W21, 24 Dec 26). The last box he could see stands */
  if (t.closest('[hidden]')) return
  last = { box: t, ...caretOf(t) }
}
function left(e: Event) {
  const t = e.target as HTMLElement | null
  if (last && t === last.box) last = { box: t, ...caretOf(t) }
}
if (typeof document !== 'undefined') {
  document.addEventListener('input', note, true)
  document.addEventListener('change', note, true)
  document.addEventListener('focusout', left, true)
}
/** the box typed or picked in last, while it is still on the page, and where its caret stood as he left it */
export function lastCaret(): { box: HTMLElement; start: number | null; end: number | null } | null {
  return last && last.box.isConnected ? last : null
}
/** the keys back in `box`, its caret where he left it — called inside the press's own handler, never after a timer, a frame
 *  or a smooth scroll: his iPhone raises the keyboard only for a box focused in the tap's own handler (142 A) */
export function caretBack(box: HTMLElement): void {
  box.focus({ preventScroll: true })
  const c = last && last.box === box ? last : null
  if (c && c.start != null) {
    try { (box as HTMLInputElement).setSelectionRange(c.start, c.end ?? c.start) } catch { /* a box with no caret */ }
  }
}
