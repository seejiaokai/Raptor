/* One Escape per press. Leave composition cancellation to the browser (chat 481, 20 Dec 26). */
window.addEventListener('keydown', e => {
  if (e.key !== 'Escape' || (!e.repeat && !e.isComposing)) return
  e.stopImmediatePropagation()
  if (!e.isComposing) e.preventDefault()
}, true)
