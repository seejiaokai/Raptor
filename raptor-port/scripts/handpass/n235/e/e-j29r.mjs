// e-j29r v1 - walker E: J29 at SHORT 460 - is the focus ring of an entry the Tab brings to the column's scroll edge cut by
// the column's clip? Tab from the name badge to each column stop; at each, the entry's box, its ring's reach (outline width
// + offset), the column's clip box, and a close-up picture of the column (2x the browser's density is not set: the
// browser's own 1.25).
import { open, signIn, users, shot, say, J, closeAll, done, toTop, toY, sleep, boxOf, row, dump } from './e-lib.mjs'
say('e-j29r v1')
const s = await open('jump142', { w: 1536, h: 460 }); const P = s.page
await signIn(s, 'ad2'); await users(s); await toTop(s); await toY(s, 900)
const nb = await boxOf(s, '#roleBadge'); await P.mouse.click(nb.x - 6, nb.y + nb.h / 2); await sleep(200)
const out = []
for (let i = 0; i < 14; i++) {
  await P.keyboard.press('Tab'); await sleep(250)
  const f = await P.evaluate(() => { const a = document.activeElement; const col = a.closest('#page-admin .adm-nav, #page-admin .adm-rail, #page-admin aside'); if (!col) return { k: a.id || a.tagName, inCol: false }; const r = a.getBoundingClientRect(), c = col.getBoundingClientRect(); const cs = getComputedStyle(a); const reach = (parseFloat(cs.outlineWidth) || 0) + (parseFloat(cs.outlineOffset) || 0); return { k: a.dataset.jump ? 'jump:' + a.dataset.jump : a.textContent.replace(/\s+/g, ' ').trim().slice(0, 16), inCol: true, top: +r.top.toFixed(1), bottom: +r.bottom.toFixed(1), left: +r.left.toFixed(1), right: +r.right.toFixed(1), reach, colTop: +c.top.toFixed(1), colBottom: +c.bottom.toFixed(1), colLeft: +c.left.toFixed(1), colRight: +c.right.toFixed(1), cutTop: +(c.top - (r.top - reach)).toFixed(1), cutBottom: +((r.bottom + reach) - c.bottom).toFixed(1), cutLeft: +(c.left - (r.left - reach)).toFixed(1), cutRight: +((r.right + reach) - c.right).toFixed(1), st: col.scrollTop } })
  if (!f.inCol) { if (out.length) break; continue }
  const cb = await boxOf(s, '#page-admin .adm-nav, #page-admin .adm-rail, #page-admin aside')
  await shot(s, `J29r-h460-${out.length + 1}-${f.k.replace(/[^a-z0-9]/gi, '').slice(0, 14)}`, { x: cb.x, y: cb.y, w: cb.w, h: cb.h })
  out.push(f)
}
say('J29r', J(out))
const cut = out.filter(f => f.cutTop > 0.5 || f.cutBottom > 0.5 || f.cutLeft > 0.5 || f.cutRight > 0.5)
row('J29 rings at the column edge (SHORT 460)', cut.length ? 'FAIL' : 'PASS', { stops: out, cut }, out.map((f, i) => `J29r-h460-${i + 1}-${f.k.replace(/[^a-z0-9]/gi, '').slice(0, 14)}.png`))
dump('j29r.json'); await done(s); await closeAll()
