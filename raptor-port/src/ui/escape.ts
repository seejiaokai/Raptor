/* Ask the open bell list before any window underneath it (chat 481, 20 Dec 26). One hook, the list's alone: whatever is
   done outside the list closes it (D4258), so while it is up it opened last. The one thing that can come over it is a
   sheet the app raises, and the list stands aside for that (topbits.tsx, topSheet). A new menu or card that can stand
   over the list must be such a sheet, or be asked here before the list. */
let first: (() => boolean) | undefined
export function escapeFirst(fn: () => boolean): () => void {
  first = fn
  return () => { if (first === fn) first = undefined }
}

/* One Escape per press. Leave composition cancellation to the browser (chat 481, 20 Dec 26). */
if (typeof window !== 'undefined') window.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return
  const composing = e.isComposing || e.keyCode === 229
  if (!e.repeat && !composing && !first?.()) return
  e.stopImmediatePropagation()
  if (!composing) e.preventDefault()
}, true)
