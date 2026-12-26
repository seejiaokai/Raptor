// Drawing 3 again (his "Yes", 26 Dec 26): the archived Recon beside a new one on 26ABSG, world "arch" (world6.mjs). The screen is
// reached by real presses; only the word and its colour are laid in. The deleted man's picture (3a) stays draw.mjs's.
import { mk, signIn, go, hit, sleep, log, done, shot, world, box } from './lib.mjs'
const s = await mk('p', world('arch'), '2026-08-12T10:30:00+08:00'), P = s.page
const ring = (sels, pad) => P.evaluate(([sels, pad]) => {
  document.querySelectorAll('.mk-ring').forEach(x => x.remove())
  for (const q of sels) for (const e of document.querySelectorAll(q)) {
    const r = e.getBoundingClientRect(); if (!r.width) continue
    const d = document.createElement('div'); d.className = 'mk-ring'
    d.style.cssText = `position:fixed;z-index:2147483000;pointer-events:none;box-sizing:border-box;border:2px dashed #b98cff;border-radius:8px;left:${Math.max(1, r.left - pad)}px;top:${r.top - pad}px;width:${Math.min(innerWidth - 2, r.right + pad) - Math.max(1, r.left - pad)}px;height:${r.height + 2 * pad}px`
    document.body.appendChild(d)
  }
}, [sels, pad])
try {
  await signIn(s, 'ad2', 'a2'); await go(s, 'tracker'); await sleep(2500)
  await P.selectOption('#courseSel', { label: '26ABSG' }); await sleep(900); await P.selectOption('#activeSel', { label: 'RECON 1' }); await sleep(900)
  await hit(s, P.locator('button[data-view]').filter({ hasText: 'Info' }).first(), 900)
  await P.evaluate(() => { document.querySelector('.c-students').scrollIntoView({ block: 'start' }) }); await sleep(400)
  log('left', JSON.stringify(await P.evaluate(() => {
    const tag = '<span style="color:var(--muted);font-weight:500;font-size:.92em"> · archived</span>'
    for (const c of document.querySelectorAll('.chips .chip')) for (const t of [...c.childNodes]) if (t.nodeType === 3 && t.data.includes('RECON 1')) { const w = document.createElement('span'); w.innerHTML = 'RECON' + tag; w.style.color = 'var(--muted)'; w.className = 'mk-name'; t.replaceWith(w) }
    for (const o of document.querySelectorAll('#activeSel option')) if (o.textContent === 'RECON 1') o.textContent = 'RECON · archived'
    for (const t of document.querySelectorAll('.keyball text')) if (t.textContent === 'RECON 1') { t.removeAttribute('textLength'); t.textContent = 'RECON'; const y = +t.getAttribute('y'), n = t.cloneNode(); window.mkAt = [t.getAttribute('text-anchor'), t.getAttribute('x'), y]; const top = y < 0 || t.getBoundingClientRect().bottom < t.closest('.keyball').getBoundingClientRect().top + 40; t.setAttribute('y', top ? y - 13 : y); n.setAttribute('y', top ? y + 0.5 : y + 13); t.classList.add('mk-top'); n.setAttribute('font-size', 12); n.setAttribute('font-weight', 500); n.textContent = 'archived'; n.style.fill = 'var(--muted)'; n.classList.add('mk-ball'); t.after(n) }
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), hit = []; while (w.nextNode()) if (w.currentNode.data.includes('RECON 1')) hit.push(w.currentNode)
    for (const t of hit) t.data = t.data.replace('RECON 1', 'RECON · archived')
    return [window.mkAt, hit.map(t => t.parentElement.id || t.parentElement.className || t.parentElement.tagName)]
  })))
  await shot(s, '3-arch-whole')
  await P.evaluate(() => { const a = document.querySelector('.mk-top').getBoundingClientRect(), b = document.querySelector('.mk-ball').getBoundingClientRect(), d = document.createElement('div'); d.id = 'mkBoth'; const l = Math.min(a.left, b.left); d.style.cssText = `position:fixed;pointer-events:none;left:${l - 1}px;top:${a.top + 3}px;width:${Math.max(a.right, b.right) - l + 1}px;height:${b.bottom - a.top - 4}px`; document.body.appendChild(d) })
  await ring(['.mk-name', '#mkBoth'], 4)
  const b = await box(s, '.c-students'); await shot(s, '3b-arch', { x: b.x, y: b.y, w: b.w, h: b.h }, 6)
  /* his iPhone's own list over the Crew box (drawn: no test browser pictures it) */
  await P.addStyleTag({ content: '#activeSel,#courseSel,#sylSel{-webkit-appearance:none!important;appearance:none!important;font-family:-apple-system,"Segoe UI",Arial,sans-serif!important}' }); await sleep(200)
  await P.evaluate(() => { const e = document.querySelector('#activeSel'); window.mkOpts = [...e.options].map(o => o.textContent); e.selectedOptions[0].textContent = 'RECON · arch'; e.style.color = 'var(--muted)' })
  log('crew box', JSON.stringify(await P.evaluate(() => { const e = document.querySelector('#activeSel'), c = getComputedStyle(e), x = document.createElement('canvas').getContext('2d'); x.font = c.font; const room = e.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight); return { room, words: ['RECON · arch', 'RECON · archived', 'RECON · del', 'TALISMAN', 'TALISMAN · arch', 'TALISMAN · del'].map(w => w + ' ' + Math.round(x.measureText(w).width)) } })))
  const sel = await P.evaluate(() => {
    document.querySelectorAll('.mk-ring').forEach(x => x.remove())
    const e = document.querySelector('#activeSel'), at = e.getBoundingClientRect(), d = document.createElement('div')
    d.style.cssText = `position:fixed;z-index:9999;left:${Math.max(8, at.left)}px;top:${at.bottom + 6}px;min-width:230px;background:#252528;border-radius:13px;box-shadow:0 12px 40px rgba(0,0,0,.6);overflow:hidden;font:400 17px/22px -apple-system,'Segoe UI',Arial,sans-serif;color:#fff`
    d.innerHTML = [...e.options].map((o, i) => `<div style="display:flex;gap:10px;padding:10px 16px 10px 14px;${i ? 'border-top:.5px solid #46464a' : ''}"><i style="width:16px;font-style:normal">${o.selected ? '✓' : ''}</i><span${window.mkOpts[i].includes('archived') ? ' class="mk-od"' : ''}>${window.mkOpts[i]}</span></div>`).join('')
    document.body.appendChild(d); const r = d.getBoundingClientRect(); return { x: 0, y: Math.max(0, at.top - 10), w: r.right + 10, h: r.bottom - at.top + 20 }
  })
  await ring(['.mk-od', '#activeSel'], 3); await shot(s, '3c-list', sel)
} catch (e) { log('ERR', String(e).slice(0, 700)); await shot(s, 'err-3').catch(() => {}) }
await done()
