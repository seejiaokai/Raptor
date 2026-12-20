/* D4258 (chat 481, 20 Dec 26): a sheet raised after the bell list takes Escape first, then the list,
   then older sheets. With focus inside Timing the list still stands aside. */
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
