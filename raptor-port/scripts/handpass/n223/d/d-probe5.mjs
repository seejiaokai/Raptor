// d-probe5 v1 - the role words as DRAWN (boxes wider than 1px) on Hunter's and Saber's short rows under 142, on 149's page
import * as L from './d-lib.mjs'
import * as H from './d-help.mjs'
const { say, J } = L
say('d-probe5 v1')
const s = await H.fresh('kestrel'); const P = s.page
await H.users(s); await H.pressFold(s, '142')
for (const cs of ['Hunter', 'Saber', 'Blade', 'Ranger']) {
  const rl = H.rowIn(s, cs === 'Ranger' ? '142' : '142', cs)
  const seen = await rl.evaluate(r => {
    const out = []
    const walk = n => { for (const c of n.childNodes) { if (c.nodeType === 3) { const rg = document.createRange(); rg.selectNodeContents(c); const b = rg.getBoundingClientRect(); if (b.width > 1 && c.textContent.trim()) out.push(c.textContent) } else if (c.nodeType === 1) { const cs = getComputedStyle(c); if (cs.display !== 'none' && cs.visibility !== 'hidden') walk(c); else out.push('[hidden: ' + c.textContent + ' (' + cs.display + ')]') } } }
    walk(r); return out
  })
  await rl.scrollIntoViewIfNeeded(); const b = await rl.boundingBox()
  await L.shot(s, `x-probe5-${cs}`, { x: b.x, y: b.y, w: 360, h: b.height })
  say(cs, J(seen))
}
await s.ctx.close(); await L.closeAll()
