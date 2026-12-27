// a288-r-draw v1 (the re-walk of BL3 / BL4, chat A288, 5 Dec 26) — R2's drawing check of the badge: A283 walker C's method
// (a283-c-draw.mjs, its badge and phone-menu blocks copied whole; walk-scripts.md §10), run on this build. Each approved
// drawing's state reached through the app's own doors at the drawing's own size and pixel density and cut by the SAME
// arithmetic the drawing script used; a288-r-draw-compare.py lays them side by side and lists every difference over ~2px.
//   e8-d-badge-r, e8b-d-badge-149, e8-p-menu-r — n176/draw-r5b-misc.mjs (desktop 1536x864 @2x, phone WebKit 402x874 @2x)
// The page clock is NOT set here: A283's method ran on the real date, and its e8b cut matched its drawing pixel for pixel.
// The world is this re-walk's (a288-r-world.mjs: Hunter View of 150, Plan of 149, made with the clock at 13 Jul).
//   cd raptor-port && node scripts/handpass/a288/a288-r-draw.mjs --out docs/img/handpass/2026-12-05-msq-s3-bl3-bl4/r
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { join, resolve } from 'node:path'
import * as L from './a288-r-lib.mjs'
const { say, row, check, J, sleep } = L
L.lot('draw', 'a288-r-draw v1')
const WORLD = JSON.parse(readFileSync('C:/Users/User/AppData/Local/Temp/claude/s/551298434042/scratchpad/r/world.json', 'utf8'))
const OUTD = resolve('docs/img/handpass/2026-12-05-msq-s3-bl3-bl4/r/draw')
mkdirSync(OUTD, { recursive: true })
const FACTS = {}
/* the drawing script's own crop: the union of the boxes, padded 14, clamped to the screen (n176/draw-lib.mjs shot) */
async function cutUnion(s, name, rects, pad = 14) {
  const [W, H] = await s.page.evaluate(() => [innerWidth, innerHeight])
  rects = rects.filter(Boolean)
  const Lx = Math.min(...rects.map(r => r.x)), T = Math.min(...rects.map(r => r.y)), R = Math.max(...rects.map(r => r.x + r.w)), B = Math.max(...rects.map(r => r.y + r.h))
  const x = Math.max(0, Lx - pad), y = Math.max(0, T - pad)
  const clip = { x, y, width: Math.max(20, Math.min(W, R + pad) - x), height: Math.max(20, Math.min(H, B + pad) - y) }
  if (!s.phone) await s.page.mouse.move(1, 1)
  await sleep(250)
  await s.page.screenshot({ path: join(OUTD, name + '-build.png'), clip })
  await s.page.screenshot({ path: join(OUTD, name + '-build-whole.png') })
  FACTS[name] = { clip, rects }
  return clip
}
const font = s => s.page.evaluate(() => { const b = document.getElementById('roleBadge'); const c = getComputedStyle(b); return { tag: b.tagName, family: c.fontFamily, size: c.fontSize, weight: c.fontWeight, spacing: c.letterSpacing, pad: c.padding, color: c.color, width: Math.round(b.getBoundingClientRect().width) } })

/* ---------- e8-d-badge-r (Hunter on 150) and e8b-d-badge-149 (Hunter on 149): desktop @2x */
{
  const p = await L.profile({ state: WORLD, scale: 2, clock: null }); const s = await L.win(p)
  await L.signIn(s, 'ad2'); await L.pick(s, '150'); await sleep(500)
  const b = (await L.badgeRead(s)).box
  await cutUnion(s, 'e8-d-badge-r', [b, { x: b.x - 280, y: 4, w: 10, h: 56 }])
  FACTS['e8-d-badge-r'].badge = await L.badgeRead(s); FACTS['e8-d-badge-r'].font = await font(s)
  await L.pick(s, '149'); await sleep(500)
  const c = (await L.badgeRead(s)).box
  await cutUnion(s, 'e8b-d-badge-149', [c, { x: c.x - 400, y: 0, w: 10, h: 60 }])
  FACTS['e8b-d-badge-149'].badge = await L.badgeRead(s); FACTS['e8b-d-badge-149'].font = await font(s)
  await p.ctx.close()
}
/* ---------- e8-p-menu-r: Hunter's phone (WebKit @2x) on 150, ☰ open, the Account block */
{
  const p = await L.profile({ size: L.PHONE, scale: 2, state: WORLD, clock: null }); const s = await L.win(p)
  await L.signIn(s, 'ad2'); await L.pickAny(s, '150'); await sleep(500)
  await L.menuOpen(s); await sleep(500)
  const blk = await s.page.evaluate(() => {
    const acc = [...document.querySelectorAll('#drawer h4')].find(x => /^account$/i.test(x.textContent.trim()))
    const line = document.getElementById('drawerAcct'), out = document.getElementById('drawerLogout')
    const a = acc.getBoundingClientRect(), o = out.getBoundingClientRect(), l = line.getBoundingClientRect()
    return { x: Math.round(Math.min(a.left, l.left, o.left)), y: Math.round(a.top), w: Math.round(Math.max(a.right, l.right, o.right) - Math.min(a.left, l.left, o.left)), h: Math.round(o.bottom - a.top) }
  })
  await cutUnion(s, 'e8-p-menu-r', [blk])
  FACTS['e8-p-menu-r'].acct = await L.acctRead(s)
  await p.ctx.close()
}
writeFileSync(join(OUTD, 'facts.json'), JSON.stringify(FACTS, null, 1))
row('the build\'s cuts, their places and the badge\'s letters', 'RECORD', { cuts: Object.fromEntries(Object.entries(FACTS).map(([k, v]) => [k, v.clip])), e8: FACTS['e8-d-badge-r'].font, e8b: FACTS['e8b-d-badge-149'].font, menu: FACTS['e8-p-menu-r'].acct })
await L.finish()
