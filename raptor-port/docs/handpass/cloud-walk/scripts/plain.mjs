/* The plain round's own helpers: things found as a person finds them, by the words on them (or their label), and where they stand. */
/* every button, tab, box and link in sight, by its words */
export const see = k => k.p.evaluate(() => {
  const out = []
  for (const e of document.querySelectorAll('button,a,input,select,textarea,[role=button],[role=tab],[role=option],[tabindex="0"],summary,label')) {
    const r = e.getBoundingClientRect(); if (r.width < 4 || r.height < 4) continue
    const x = r.left + r.width / 2, y = r.top + r.height / 2; if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) continue
    const t = document.elementFromPoint(x, y); if (!t || !(t === e || e.contains(t))) continue
    const w = (e.value !== undefined && e.tagName !== 'BUTTON' ? `[box "${e.value}"] ${e.placeholder || ''} ` : '') + (e.innerText || e.getAttribute('aria-label') || e.title || '').replace(/\s+/g, ' ').trim()
    out.push(`${w.slice(0, 60)} @${Math.round(x)},${Math.round(y)}`)
  }
  return out.slice(0, 120).join(' | ')
})
/* the words in sight, top to bottom */
export const words = k => k.p.evaluate(() => {
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), out = []
  for (let n; (n = w.nextNode());) { const t = n.textContent.trim(); if (!t) continue; const g = document.createRange(); g.selectNodeContents(n); const r = g.getBoundingClientRect(); if (r.width < 2 || r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) continue; const e = document.elementFromPoint(Math.min(innerWidth - 1, Math.max(0, r.left + r.width / 2)), Math.min(innerHeight - 1, Math.max(0, r.top + r.height / 2))); if (!e || !(n.parentElement === e || n.parentElement.contains(e) || e.contains(n.parentElement))) continue; out.push(t) }
  return out.join(' ¦ ').slice(0, 3500)
})
/* a press at a spot on the screen, as the finger or the mouse does it, then a picture */
export const tap = async (k, x, y, lab, n = 700) => { await k.raw(x, y); await k.wait(n); const note = await k.note(); const f = await k.pic(lab); k.out(`${lab}: pressed ${x},${y} → ${f} ; note: ${note}`) }
/* a press on the thing in sight with these words */
export const on = async (k, text, lab, n = 700, nth = 0) => {
  const at = await k.p.evaluate(([text, nth]) => {
    const hit = []
    const real = 'button,a,input,select,textarea,[role=button],[role=tab],[role=option]'
    for (const e of [...document.querySelectorAll(real), ...document.querySelectorAll('[tabindex="0"],td,span,label,div')]) {
      if (hit.length && !e.matches(real)) continue
      const w = (e.innerText || e.getAttribute('aria-label') || e.title || e.placeholder || '').replace(/\s+/g, ' ').trim()
      if (w !== text && e.getAttribute('aria-label') !== text && e.title !== text) continue
      const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; if (r.width < 4 || x < 0 || y < 0 || x > innerWidth || y > innerHeight) continue
      const t = document.elementFromPoint(x, y); if (!t || !(t === e || e.contains(t) || t.contains(e))) continue
      if (hit.some(h => Math.abs(h[0] - x) < 12 && Math.abs(h[1] - y) < 12)) continue
      hit.push([x, y])
    }
    return hit[nth] ? [...hit[nth], hit.length] : null
  }, [text, nth])
  if (!at) throw Error(`nothing in sight reads "${text}"`)
  await k.raw(at[0], at[1]); if (lab) { await k.wait(60); await k.pic(lab + '-at-once') } await k.wait(n)
  const note = await k.note(), f = lab ? await k.pic(lab) : ''
  k.out(`pressed "${text}" at ${Math.round(at[0])},${Math.round(at[1])} (${at[2]} alike) → ${f} ; note: ${note}`)
}
/* typed into the box that holds the cursor, what was there replaced */
export const write = async (k, v) => { await k.p.keyboard.press('Control+A'); await k.p.keyboard.type(v, { delay: 20 }); await k.wait(200) }
