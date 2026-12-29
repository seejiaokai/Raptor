/* One Escape per press. Leave composition cancellation to the browser (chat 481, 20 Dec 26). */
if (typeof window !== 'undefined') window.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return
  const composing = e.isComposing || e.keyCode === 229
  if (!e.repeat && !composing) return
  e.stopImmediatePropagation()
  if (!composing) e.preventDefault()
}, true)
/* ONE ENTER, ONE PRESS (D4347, D4761, D287 (3), D3413: a question, and a save, each take a press of their own; two blind designs, 28 Dec 26). The
   browser repeats Enter's down while it is held, each repeat to whatever has the keys by then: Delete asked and answered itself, "Keep editing" went
   on to save. A repeat presses and saves nothing. Let through, the same Shift, Ctrl, Alt and Cmd down: where the press began and nothing took it, more
   lines in a long box, more spaces, more of the page; and Enter through the boxes that say they are walked by it, each naming the walk it belongs to
   (data-enter-walks). A pointer press, the window losing the keys or a repeat refused ends the hold; the let-go is never waited for, since a window
   without the keys never hears it. An Enter that ends a word being composed is the browser's alone, as Escape's is, above */
if (typeof window !== 'undefined') {
  const LINES = 'textarea, [contenteditable=""], [contenteditable="true"]'
  const walkOf = (at: Element | null): string => at?.getAttribute('data-enter-walks') ?? ''
  let press: KeyboardEvent | null = null, walk = ''
  const over = (): void => { press = null }
  window.addEventListener('pointerdown', over, true)
  window.addEventListener('blur', over)
  window.addEventListener('keydown', e => {
    if (e.key !== 'Enter' && e.key !== ' ') return
    if (e.isComposing || e.keyCode === 229) { over(); e.stopImmediatePropagation(); return }
    const at = e.target instanceof Element ? e.target : null
    if (!e.repeat) { press = e; walk = walkOf(at); return }
    if (at && press?.key === e.key && press.shiftKey === e.shiftKey && press.ctrlKey === e.ctrlKey && press.altKey === e.altKey && press.metaKey === e.metaKey) {
      const here = press.target === at && !press.defaultPrevented
      if (here && (e.key === ' ' || at.matches(LINES))) return
      if (e.key === 'Enter' && walk && walkOf(at) === walk) return
    }
    over(); e.stopImmediatePropagation(); e.preventDefault()
  }, true)
}
