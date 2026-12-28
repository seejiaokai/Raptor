/* THE NEW WORDS, PUT IN ON THE PAGE (the design: docs/superpowers/briefs/2026-12-28-plan-not-last-admin-drawing.md).
   Words only: the app's own note, amber line and bell line, nothing restyled. */
export const WORDS = {
  hunterSave: 'Saved. 150 now has no admin. Only a master admin can make one.',
  masterSave: "Saved. 150 now has no admin. You can make one on 150's Admin → Users.",
  masterUndo: "Undid: Plan of 150 given · Ranger. 150 now has no admin. You can make one on 150's Admin → Users.",
  masterPosting: day => `150 will have no admin from ${day}. You can make one on 150's Admin → Users.`,
  bellWhat: 'Now has no admin · Hunter. Tap to make one.',
}
/* the app's passing note, raised by the app's own code (window.toast), amber, in its own place */
export async function note(page, words) {
  await page.evaluate(w => window.toast(w, 'warn'), words)
  await page.waitForTimeout(500)
  const r = await page.evaluate(() => { const t = document.getElementById('toastEl'), b = t.getBoundingClientRect(); return { words: t.textContent, color: t.style.color, x: b.x, y: b.y, w: b.width, h: b.height, sw: innerWidth } })
  if (r.words !== words || r.x < 0 || r.x + r.w > r.sw) throw new Error('note: ' + JSON.stringify(r))
  console.log('NOTE PUT IN', JSON.stringify(r))
}
/* the posting sheet's amber line, just above Post out: its words alone */
export async function postingLine(page, words) {
  const was = await page.evaluate(w => { const e = [...document.querySelectorAll('[data-testid="po-blocked"]')].find(e => e.getClientRects().length); const was = e.textContent; e.textContent = w; return was }, words)
  console.log('POSTING LINE', JSON.stringify({ was, now: words }))
}
/* the bell, choice A: a copy of a real line of the list, its words changed, put first; no squadron number on it */
export async function bellLine(page, day, what) {
  const r = await page.evaluate(([day, what]) => {
    const src = document.querySelector('[data-testid="bell-list"] .bl-line.unread'), c = src.cloneNode(true)
    c.setAttribute('data-testid', 'bell-line-new')
    c.querySelectorAll('.bl-sqn, .bl-col').forEach(e => e.remove())
    c.querySelector('.bl-name').textContent = '150'
    c.querySelector('.bl-day').textContent = day
    const w = c.querySelectorAll('.bl-what'); w[0].textContent = what; for (const x of [...w].slice(1)) x.remove()
    c.querySelector('.bl-ago').textContent = 'now'
    src.parentElement.prepend(c); src.parentElement.scrollTop = 0
    return { from: src.innerText, to: c.innerText }
  }, [day, what])
  console.log('BELL LINE', JSON.stringify(r))
}
/* the mark: one thin box on the element itself (an outline takes no room) */
export async function mark(page, sel, off = 3) {
  await page.evaluate(([sel, off]) => {
    document.querySelectorAll('[data-mark]').forEach(e => { e.style.outline = ''; e.style.outlineOffset = ''; e.removeAttribute('data-mark') })
    if (!sel) return
    const e = [...document.querySelectorAll(sel)].filter(e => e.getClientRects().length).pop(), a = JSON.stringify(e.getBoundingClientRect())
    e.dataset.mark = '1'; e.style.outline = '2px solid #ff5fa2'; e.style.outlineOffset = off + 'px'
    if (JSON.stringify(e.getBoundingClientRect()) !== a) throw new Error('the mark moved it')
  }, [sel, off])
}
