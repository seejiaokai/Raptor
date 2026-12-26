// k-86 v1 - card 86 (a man still with another squadron after his posting date - here one who became SANS - shows in
// that squadron's list at the foot of Users with no mark, where his own squadron's page marks him: the walk's F58 / H1).
// World `cards`; the test browser's clock installed at the real now (4 Dec 26) and moved past midnight - a stand-in for
// the day passing, named so.
//   Set-up by presses: Kestrel (149's admin, ad9) posts Condor (149's pilot) out with SANS on 5 Dec on the Leave War's
//   one-day sheet. The day moved to 5 Dec 08:00.
//   Read: Kestrel's own 149 Users - Condor's row, tagged (raw); Hunter (142's admin, ad2) on 142's Users with "149" at the
//   foot opened - Condor under People, no tag (raw). The two cut rows laid one above the other on a plain page with a
//   label each, captured at the same density: c86-today-d. Then choice B drawn OVER Hunter's running page by script (the
//   app's own tag, copied from another row's, put on Condor's row with his own page's words, nothing written into the
//   app): c86-b-d.
// node docs/mock/2026-12-05-msq-s2-u6c-show/k-86.mjs   (from raptor-port/)
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { open, done, closeAll, signIn, signOut, users, sleep, say, fact, ring, unmark, shot, rest, moveDay, postOut, foldUnit, press, sgToday, OUT, TMP } from './k-lib.mjs'
const TODAY = sgToday()
const facts = { today: TODAY }
const s = await open('cards', { clock: new Date() })
const rowOf = cs => s.page.evaluate(cs => {
  const r = [...document.querySelectorAll('#page-admin .acc-row[data-person]')].filter(e => e.getBoundingClientRect().height > 1).find(e => (e.querySelector('.acc-name')?.childNodes[0]?.textContent || '').trim() === cs)
  if (!r) return null
  r.scrollIntoView({ block: 'center' })
  const head = r.closest('[data-testid^="acc-fold-"], .od-grp, .acc-group, section')?.querySelector('h4')
  const b = r.getBoundingClientRect()
  return { x: b.left, y: b.top, w: b.width, h: b.height, text: r.textContent.replace(/\s+/g, ' ').trim(), head: head?.textContent.replace(/\s+/g, ' ').trim() ?? null, tag: [...r.querySelectorAll('[data-testid^="po-tag-"], .od-po')].map(t => t.textContent.trim()) }
}, cs)
try {
  await signIn(s, 'ad9')
  facts.post = await postOut(s, 'Condor', 'sans', '2026-12-05', TODAY)
  await moveDay(s, '2026-12-05T08:00:00+08:00')
  await users(s); await sleep(900)
  await rowOf('Condor'); await rest(s); await sleep(300)
  const own = await rowOf('Condor'); facts.own = own
  await s.page.screenshot({ path: resolve(TMP, 'c86-own-row.png'), clip: { x: own.x - 8, y: own.y - 6, width: own.w + 16, height: own.h + 12 } })
  await signOut(s); await signIn(s, 'ad2'); await users(s); await sleep(800)
  const u = await foldUnit(s, 149)
  await press(s, `#page-admin [data-fold="${u}"]`, 900)
  facts.foldHead = await s.page.evaluate(u => document.querySelector(`#page-admin [data-fold="${u}"]`)?.textContent.replace(/\s+/g, ' ').trim(), u)
  await rowOf('Condor'); await rest(s); await sleep(300)
  const fr = await rowOf('Condor'); facts.fold = fr
  await s.page.screenshot({ path: resolve(TMP, 'c86-fold-row.png'), clip: { x: fr.x - 8, y: fr.y - 6, width: fr.w + 16, height: fr.h + 12 } })
  /* choice B drawn: the app's own tag element copied from a tagged row on this page, given Condor's own-page words */
  facts.drawnB = await s.page.evaluate(([words]) => {
    const src = [...document.querySelectorAll('#page-admin [data-testid^="po-tag-"], #page-admin .od-po')].find(t => t.getBoundingClientRect().width > 1)
    const r = [...document.querySelectorAll('#page-admin .acc-row[data-person]')].filter(e => e.getBoundingClientRect().height > 1).find(e => (e.querySelector('.acc-name')?.childNodes[0]?.textContent || '').trim() === 'Condor')
    if (!src || !r) return 'no source tag or row'
    const sub = r.querySelector('.acc-sub') || r
    const t = src.cloneNode(true); t.removeAttribute('data-testid'); t.textContent = words; t.classList.add('k-drawn')
    sub.appendChild(document.createTextNode(' ')); sub.appendChild(t)
    return sub.textContent.replace(/\s+/g, ' ').trim()
  }, [own.tag[0] || 'posted out 5 Dec · SANS'])
  await sleep(300)
  const fb = await rowOf('Condor'); await rest(s); await sleep(200)
  const fb2 = await rowOf('Condor')
  const hd = await s.page.evaluate(u => { const b = document.querySelector(`#page-admin [data-fold="${u}"]`).getBoundingClientRect(); return { x: b.left, y: b.top, w: b.width, h: b.height } }, u)
  const top = Math.max(0, Math.min(hd.y, fb2.y - 60))
  await ring(s, { x: fb2.x, y: fb2.y, w: fb2.w, h: fb2.h }, 'B (drawn): Condor marked as his own page marks him', 'below')
  await shot(s, 'c86-b-d', { x: fb2.x - 8, y: top, w: fb2.w + 16, h: fb2.y + fb2.h + 40 - top }, 4)
  await unmark(s)
  /* today's picture: the two cut rows, one above the other, each labelled */
  const img = f => 'data:image/png;base64,' + readFileSync(resolve(TMP, f)).toString('base64')
  const p = await s.ctx.newPage()
  await p.setContent(`<body style="margin:0;background:#0b0e12;font:600 13px Arial,sans-serif;color:#e8ebf0">
    <div id="c" style="display:inline-block;padding:10px 12px;">
    <div style="margin:2px 0 6px;color:#9ad7e8">On 149's own Users (Kestrel, 149's admin, sees):</div>
    <img src="${img('c86-own-row.png')}" style="width:${own.w + 16}px;display:block;border:1px solid #2a313b">
    <div style="margin:14px 0 6px;color:#9ad7e8">In 149's list at the foot of 142's Users (Hunter, 142's admin, sees):</div>
    <img src="${img('c86-fold-row.png')}" style="width:${fr.w + 16}px;display:block;border:1px solid #2a313b">
    </div></body>`)
  await sleep(300)
  await p.locator('#c').screenshot({ path: resolve(OUT, 'c86-today-d.png'), scale: 'device' })
  await p.close()
  facts.errs = s.errs
} finally { fact('c86', facts); await done(s); await closeAll() }
say(JSON.stringify(facts, null, 1))
