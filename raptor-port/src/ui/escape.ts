/* One Escape per press. Leave composition cancellation to the browser (chat 481, 20 Dec 26). */
if (typeof window !== 'undefined') window.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return
  const composing = e.isComposing || e.keyCode === 229
  if (!e.repeat && !composing) return
  e.stopImmediatePropagation()
  if (!composing) e.preventDefault()
}, true)
/* ONE ENTER, ONE PRESS (two blind designs, 28 Dec 26: a question, and a save, each take a press of their own, so that what D4347, D4761, D287 (3)
   and D3413 ask is asked; none of them speaks of a held key). The browser repeats Enter's down while it is held, each repeat to whatever has the keys by then: Delete asked and answered itself, "Keep editing" went
   on to save. A repeat presses and saves nothing. Let through, the same Shift, Ctrl, Alt and Cmd down: where the press began and nothing took it, more
   lines in a long box, more spaces, more of the page; and Enter through the boxes that say they are walked by it, each naming the walk it belongs to
   (data-enter-walks). A pointer press, the window losing the keys, a key of a word being composed (but an Escape, stopped above) or a repeat refused ends the hold; the let-go is never waited for, since a window
   without the keys never hears it. An Enter that ends a word being composed is the browser's alone, as Escape's is, above.
   A FRESH PRESS IS IN TWO HALVES: the page hears the key go down, then the browser does its own half (it says "keypress": Enter
   presses the button or makes the line, Space types itself) on whatever has the keys BY THEN. A box that saves and closes its window at the first half handed the second to
   the button the keys went back to: a Required row renamed, and its window open again (the walk of 30 Dec 26). So that half is refused anywhere but
   where the press began. It is asked as it lands, since the keys may move late. One with no first half of its own key still owed (an on-screen keyboard) is let through */
if (typeof window !== 'undefined') {
  const LINES = 'textarea, [contenteditable=""], [contenteditable="true"]'
  const walkOf = (at: Element | null): string => at?.getAttribute('data-enter-walks') ?? ''
  let press: KeyboardEvent | null = null, walk = '', first: KeyboardEvent | null = null
  const over = (): void => { press = null }
  window.addEventListener('pointerdown', over, true)
  window.addEventListener('blur', over)
  window.addEventListener('keydown', e => {
    first = null
    /* (whatever its name, but Escape, stopped above: Windows' input methods call every key of a composition "Process") */
    const composing = e.isComposing || e.keyCode === 229
    if (composing) over()
    if (e.key !== 'Enter' && e.key !== ' ') return
    if (composing) { e.stopImmediatePropagation(); return }
    first = e
    const at = e.target instanceof Element ? e.target : null
    if (!e.repeat) { press = e; walk = walkOf(at); return }
    if (at && press?.key === e.key && press.shiftKey === e.shiftKey && press.ctrlKey === e.ctrlKey && press.altKey === e.altKey && press.metaKey === e.metaKey) {
      const here = press.target === at && !press.defaultPrevented
      if (here && (e.key === ' ' || at.matches(LINES))) return
      if (e.key === 'Enter' && walk && walkOf(at) === walk) return
    }
    over(); e.stopImmediatePropagation(); e.preventDefault()
  }, true)
  window.addEventListener('keypress', e => {
    const was = first; first = null
    if (!was || was.key !== e.key || was.defaultPrevented || was.target === e.target) return
    e.stopImmediatePropagation(); e.preventDefault()
  }, true)
}
