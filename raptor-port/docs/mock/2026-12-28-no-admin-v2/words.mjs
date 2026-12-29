/* THE NEW WORDS AND THE ONE NEW BUTTON, PUT IN ON THE PAGE (the design: docs/superpowers/briefs/2026-12-28-plan-not-last-admin-drawing.md,
   "Version 2"). The app's own looks only:
   - the reminder on 150's row: a second grey line under the row's name (.acc-sub), as "Home base · 1 person" above it;
   - its button: the look of "Edit on 142 →" (.acc-acts .acc-jump), at the row's right edge, beside the name's own button, never inside it;
   - the reminder at the top of 150's Admin → Users: the grey line the app already puts at the top of Squadron config
     ("This is 149's set-up. …", .adm-note), first in the section, above the search row. 16px under it: the search row paints the
     card's colour 16px above itself (postout.css .od-topwrap::before, 15-admin-help.css #accTop::before), so nothing is covered;
   - the note: the app's passing note, amber; the posting sheet's amber line: its words alone;
   - "+ New squadron": the label's and the sentence's words alone. */
export const WORDS = {
  label: 'Give Plan to',
  sentence: 'Ranger gets Plan of 150, full access to it, but cannot make its admins. Once saved, make one on 150\'s Admin → Users.',
  row: 'No admin of its own.',
  rowNobody: 'No admin of its own. Only a master admin can plan it.',
  button: 'Make an admin on 150 →',
  topMaster: '150 has no admin of its own. Add a person with a sign-in, or open a member, then set Role to Admin.',
  topPlan: 'You plan 150, but it has no admin of its own. Ask a master admin to make one.',
  hunterSave: 'Saved. Only a master admin can plan 150 now. Ask one to make an admin of 150.',
  masterPosting: day => `From ${day}, only a master admin can plan 150. Make an admin of 150 on its Admin → Users.`,
}
/* "+ New squadron", open: the label over the admin list and the sentence under it */
export async function newSqnForm(page) {
  const r = await page.evaluate(w => {
    const l = document.querySelector('label[for="sqNewAdmin"]'), n = document.getElementById('sqNewNote'), was = [l.textContent, n.textContent]
    l.textContent = w.label; n.textContent = w.sentence; return { was, now: [l.textContent, n.textContent] }
  }, { label: WORDS.label, sentence: WORDS.sentence })
  console.log('FORM', JSON.stringify(r))
}
/* 150's row on Admin → Squadrons: the reminder and the button */
export async function row150(page, words = WORDS.row) {
  const r = await page.evaluate(([words, button]) => {
    const row = [...document.querySelectorAll('#sqList .acc-row')].find(e => e.querySelector('.acc-name').textContent === '150')
    row.querySelectorAll('[data-drawn]').forEach(e => e.remove())
    const s = document.createElement('span'); s.className = 'acc-sub'; s.dataset.drawn = 'line'; s.textContent = words; row.querySelector('.acc-main').append(s)
    const a = document.createElement('span'); a.className = 'acc-acts'; a.dataset.drawn = 'button'
    const b = document.createElement('button'); b.type = 'button'; b.className = 'acc-jump'; b.textContent = button; a.append(b); row.append(a)
    const R = e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(Math.round) }
    const text = e => { const g = document.createRange(); g.selectNodeContents(e); return g.getBoundingClientRect().left }
    const c = getComputedStyle(b), off = text(s) - text(row.querySelector('.acc-name'))
    if (Math.abs(off) > 0.5) throw new Error('the reminder stands off the name by ' + off)
    if (R(s)[2] > R(b)[0] || R(b)[2] > R(row)[2] + 1) throw new Error('the button meets the line or leaves the row')
    return { row: R(row), line: R(s), button: R(b), look: [c.fontSize, c.fontWeight, c.color], off }
  }, [words, WORDS.button])
  console.log('ROW 150', JSON.stringify(r))
}
/* the reminder at the top of 150's Admin → Users */
export async function topLine(page, words) {
  const r = await page.evaluate(words => {
    document.querySelectorAll('#admUsers > [data-drawn]').forEach(e => e.remove())
    const p = document.createElement('p'); p.className = 'adm-note'; p.dataset.drawn = 'top'; p.style.margin = '0 0 16px'; p.textContent = words
    const sec = document.getElementById('admUsers'); sec.prepend(p)
    const a = p.getBoundingClientRect(), find = document.querySelector('#accFind').closest('.od-findrow').getBoundingClientRect(), head = document.querySelector('.adm-pane-head').getBoundingClientRect()
    const g = document.createRange(); g.selectNodeContents(p)
    const seen = [...g.getClientRects()].every(q => p.contains(document.elementFromPoint(q.left + 3, q.bottom - 2)) || q.bottom < 0)
    if (!seen || a.top < head.bottom || a.bottom > find.top) throw new Error('the reminder is covered or covers something')
    return { line: [a.left, a.top, a.right, a.bottom].map(Math.round), lines: g.getClientRects().length, head: Math.round(head.bottom), search: Math.round(find.top), look: [getComputedStyle(p).fontSize, getComputedStyle(p).color] }
  }, words)
  console.log('TOP LINE', JSON.stringify(r))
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
/* the mark: one thin box on each element named (an outline takes no room) */
export async function mark(page, sels, off = 3) {
  await page.evaluate(([sels, off]) => {
    document.querySelectorAll('[data-mark]').forEach(e => { e.style.outline = ''; e.style.outlineOffset = ''; e.style.position = ''; e.style.zIndex = ''; e.removeAttribute('data-mark') })
    for (const one of sels) {
      const [sel, own] = [].concat(one)
      const e = [...document.querySelectorAll(sel)].filter(e => e.getClientRects().length).pop(), a = JSON.stringify(e.getBoundingClientRect())
      e.dataset.mark = '1'; e.style.outline = '2px solid #ff5fa2'; e.style.outlineOffset = (own ?? off) + 'px'
      /* the search row paints the card's colour up to the foot of the reminder: the mark's own foot is lifted above it for the picture; the line stands where it stood */
      if (e.dataset.drawn === 'top') { e.style.position = 'relative'; e.style.zIndex = '41' }
      if (JSON.stringify(e.getBoundingClientRect()) !== a) throw new Error('the mark moved it')
    }
  }, [sels ? [].concat(sels) : [], off])
}
