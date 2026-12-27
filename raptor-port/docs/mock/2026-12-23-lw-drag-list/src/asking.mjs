/* Question 3's two other pictures (23 Dec 26).
   q3-real    the app as it is: "Delete" really pressed once over the 20 leaves, nothing drawn on it
   q3-same    the row before the press over the row after it, from draw.mjs's own two pictures, with two thin lines at the button's edges
   Run: go.sh asking.mjs */
import { readFileSync } from 'node:fs'
import { start, stop, finishWalk, world, T, OUT } from './lib.mjs'
import { CUT, HEX } from './data.mjs'
const b = await start(); let bad = 0
try {
  const w = await world({ phone: true, from: 'w20' }), { p } = w
  for (let i = 0; i < 25; i++) { await w.drag(CUT, 7, 18, HEX); if ((await w.L(T('sel-span')).innerText()).startsWith('7–18 Dec')) break; await w.close() }
  const rect = () => p.evaluate(s => { const r = document.querySelector(s).getBoundingClientRect(); return [r.left, r.top, r.width, r.height] }, T('sel-delete'))
  const before = await rect(); await w.press(T('sel-delete')); await w.nap(700); const after = await rect()
  const clip = await p.evaluate(() => {
    const s = document.querySelector('[data-testid="select-sheet"]'), R = e => e.getBoundingClientRect(), a = R(s.querySelector('[data-testid="sel-actions"]')), n = [...s.querySelectorAll('.note.warn')].filter(e => R(e).width > 0).map(e => R(e).top)
    return { x: R(s).left + 1, y: Math.min(a.top, ...n) - 4, width: R(s).width - 2, height: Math.min(R(s).bottom - 2, a.bottom + 5) - Math.min(a.top, ...n) + 4, words: s.querySelector('[data-testid="sel-delete"]').innerText, notes: [...s.querySelectorAll('.note.warn')].map(e => e.innerText) }
  })
  console.log('real app, Delete before', before, 'after', after, JSON.stringify(clip)); const { x, y, width, height } = clip
  await p.screenshot({ path: OUT + 'img/q3-real-phone.png', clip: { x, y, width, height }, caret: 'hide' }); await w.ctx.close()

  const png = f => { const d = readFileSync(`${OUT}img/${f}.png`); return { w: d.readUInt32BE(16) / 2, h: d.readUInt32BE(20) / 2, src: 'data:image/png;base64,' + d.toString('base64') } }
  /* the Refuse button's edges inside the picture: phone window's own left edge is 12 px in, the picture starts 1 px inside it */
  const A = png('q3-rest-refuse-phone'), B = png('q3-a-refuse-phone'), held = JSON.parse(process.env.EDGES ?? '[101.5,185]')
  const c = await b.newContext({ viewport: { width: 402, height: 500 }, deviceScaleFactor: 2 }), q = await c.newPage()
  await q.setContent(`<style>body{margin:0;background:#0b0e12;font:600 13px/18px "Segoe UI",sans-serif;color:#b8c2ce}#x{position:relative;width:${A.w}px;padding:0}p{margin:0;padding:8px 12px 6px}img{display:block;width:${A.w}px}i{position:absolute;height:46px;width:0;border-left:1px dashed #ffd400}</style>
    <div id="x"><p>Before the press: 83.5 wide, 32 tall</p><img src="${A.src}"><p>After one press: 83.5 wide, 32 tall</p><img src="${B.src}">${[32 + 42 - 7, 64 + B.h + 42 - 7].map(t => held.map(x => `<i style="left:${x - .5}px;top:${t}px"></i>`).join("")).join("")}</div>`)
  await q.locator('#x').screenshot({ path: OUT + 'img/q3-same-phone.png' }); await c.close()
} catch (e) { bad = 1; console.log(String(e.stack).slice(0, 900)) }
await stop(); await finishWalk(bad)
