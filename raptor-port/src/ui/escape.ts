/* One Escape per press. Leave composition cancellation to the browser (chat 481, 20 Dec 26). */
if (typeof window !== 'undefined') window.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return
  const composing = e.isComposing || e.keyCode === 229
  if (!e.repeat && !composing) return
  e.stopImmediatePropagation()
  if (!composing) e.preventDefault()
}, true)
