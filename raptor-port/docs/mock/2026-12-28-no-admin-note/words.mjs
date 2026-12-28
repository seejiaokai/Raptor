/* THE NEW WORDS, PUT IN ON THE PAGE (the design: docs/superpowers/briefs/2026-12-28-plan-not-last-admin-drawing.md).
   Words only: the app's own note, amber line and bell line, nothing restyled. */
export const WORDS = {
  hunterSave: 'Saved. 150 now has no admin. Only a master admin can make one.',
  masterSave: "Saved. 150 now has no admin. You can make one on 150's Admin → Users.",
  masterUndo: "Undid: Plan of 150 given · Ranger. 150 now has no admin. You can make one on 150's Admin → Users.",
  masterPosting: day => `150 will have no admin from ${day}. You can make one on 150's Admin → Users.`,
  bellWhat: '150 now has no admin · Hunter. Tap to make one.',
  bellAgain: '150 has an admin again · Hunter',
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
/* the bell, choice A: a copy of a real line of the list (the one named `from`), its title, day and words changed, put first.
   The squadron's number stands where the bell itself draws it (state/belltap.ts): in its own column in front while more
   than one squadron is on; else grey, straight after the title, on a line of a squadron switched off. */
export async function bellLine(page, { from, num, day, what, read }) {
  const r = await page.evaluate(({ from, num, day, what, read }) => {
    const src = [...document.querySelectorAll('[data-testid="bell-list"] .bl-line')].find(l => l.querySelector('.bl-name').textContent === from), c = src.cloneNode(true)
    c.removeAttribute('data-testid'); c.dataset.drawn = what.includes('again') ? 'again' : 'new'
    if (read) c.classList.remove('unread')
    const name = c.querySelector('.bl-name'); name.textContent = 'Admins'
    c.querySelectorAll('.bl-t > .bl-sqn').forEach(e => e.remove())
    const col = c.querySelector('.bl-col > .bl-sqn')
    if (col) { if (col.textContent !== num) throw new Error('the copied line is not of ' + num) } else { const s = document.createElement('span'); s.className = 'bl-sqn'; s.textContent = num; name.after(s) }
    c.querySelector('.bl-day').textContent = day
    const w = c.querySelectorAll('.bl-what'); w[0].textContent = what; for (const x of [...w].slice(1)) x.remove()
    c.querySelector('.bl-ago').textContent = 'now'
    const box = document.querySelector('[data-testid="bell-list"] .bl-scroll'); box.prepend(c); box.scrollTop = 0
    return { from: src.innerText, markup: c.querySelector('.bl-t').outerHTML, words: c.innerText }
  }, { from, num, day, what, read })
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
