// d-probe4 v1 - the gap before "· also views 149" on a short row and on People (lead check), measured on its ink boxes
import * as L from './d-lib.mjs'
import * as H from './d-help.mjs'
const { say, J } = L
say('d-probe4 v1')
const s = await H.fresh('kestrel'); const P = s.page
await H.users(s); await H.pressFold(s, '142')
const m = await P.evaluate(() => {
  const out = []
  for (const r of document.querySelectorAll('#page-admin .acc-row')) {
    const sub = r.querySelector('.acc-sub'); if (!sub || !/also/.test(sub.textContent)) continue
    const kids = [...sub.childNodes].map(n => { const rg = document.createRange(); rg.selectNodeContents(n); const b = rg.getBoundingClientRect(); return { t: (n.textContent || '').replace(/ /g, '␣'), l: Math.round(b.left * 10) / 10, r: Math.round(b.right * 10) / 10, cls: n.className || '#text' } })
    out.push({ who: r.querySelector('.acc-name')?.childNodes[0]?.textContent, html: sub.outerHTML.slice(0, 300), kids })
  }
  return out
})
say(J(m))
const rl = H.rowIn(s, '142', 'Ranger'); await rl.scrollIntoViewIfNeeded()
const b = await rl.boundingBox(); await L.shot(s, 'x-probe4-gap', { x: b.x, y: b.y, w: 320, h: b.height })
const hb = H.ownRow(s, 'Hunter'); await hb.scrollIntoViewIfNeeded(); const b2 = await hb.boundingBox(); await L.shot(s, 'x-probe4-gap-people', { x: b2.x, y: b2.y, w: 320, h: b2.height })
await s.ctx.close(); await L.closeAll()
