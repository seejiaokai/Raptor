// Chat A282, 5 Dec 26: the morning questions' pictures — each a walk picture cut to what its question is about, the
// place marked with an amber outline, drawn at 2x so it stays sharp on a phone. Nothing here drives the app: it only
// cuts and marks pictures the walk already took (docs/img/handpass/2026-12-05-msq-b1-rest-282/).
//   cd raptor-port && node scripts/handpass/a282/morning-pics.mjs
import { readFileSync, mkdirSync } from 'node:fs'
import { chromium, LAUNCH } from '../../drawcheck/lib.mjs'
const SRC = 'docs/img/handpass/2026-12-05-msq-b1-rest-282/'
const OUT = 'docs/mock/2026-12-05-a282-morning-questions/'
mkdirSync(OUT, { recursive: true })
// [out, source, clip {x,y,w,h} or null for the whole picture, marks [{x,y,w,h}] in the CUT picture's own pixels]
const PICS = [
  ['q4-one-squadron-bell.png', 'r1/L3-bell-numbers/03-C26-kestrel-bell-list.png', null, [{ x: 36, y: 20, w: 50, h: 20 }]],
  ['q4-two-squadron-bell.png', 'judge/judge-drawd/01-draw-d-three-on-unread.png', null, [{ x: 152, y: 147, w: 164, h: 34 }]],
  ['q5-off-button-grey.png', 'r1/L3-bell-numbers/30-C29-149-off.png', { x: 878, y: 50, w: 350, h: 258 }, [{ x: 98, y: 220, w: 48, h: 34 }]],
  ['q6-one-on-cyan.png', 'r1/L3-bell-numbers/31-C29-150-off-0.png', { x: 878, y: 50, w: 350, h: 208 }, [{ x: 48, y: 168, w: 50, h: 34 }]],
  ['q12-eight-colours.png', 'judge/eight-colours.png', { x: 0, y: 0, w: 700, h: 300 }, []],
  ['q14-show-row-cut.png', 'judge/judge-C52d-unread/07-C52j-d-5-start.png', null, [{ x: 204, y: 72, w: 48, h: 36 }]],
  ['q15-made-an-admin.png', 'r1/L1-signin-line/12-C01-merlin-bell-list.png', null, [{ x: 36, y: 38, w: 190, h: 20 }]],
]
const b = await chromium.launch(LAUNCH)
for (const [out, src, clip, marks] of PICS) {
  const data = 'data:image/png;base64,' + readFileSync(SRC + src).toString('base64')
  const pg = await b.newPage({ viewport: { width: 800, height: 600 }, deviceScaleFactor: 2 })
  await pg.setContent(`<body style="margin:0;background:#0d1117"><img id="i" src="${data}" style="display:block"></body>`)
  await pg.waitForFunction(() => document.getElementById('i').complete)
  const nat = await pg.evaluate(() => { const i = document.getElementById('i'); return { w: i.naturalWidth, h: i.naturalHeight } })
  const c = clip || { x: 0, y: 0, w: nat.w, h: nat.h }
  await pg.setViewportSize({ width: c.w, height: c.h })
  await pg.evaluate(({ c, marks }) => {
    const i = document.getElementById('i'); i.style.position = 'absolute'; i.style.left = -c.x + 'px'; i.style.top = -c.y + 'px'
    document.body.style.cssText = 'margin:0;background:#0d1117;position:relative;overflow:hidden;width:' + c.w + 'px;height:' + c.h + 'px'
    for (const m of marks) {
      const d = document.createElement('div')
      d.style.cssText = 'position:absolute;box-sizing:border-box;border:2px solid #ffb020;border-radius:6px;left:' + m.x + 'px;top:' + m.y + 'px;width:' + m.w + 'px;height:' + m.h + 'px'
      document.body.appendChild(d)
    }
  }, { c, marks })
  await pg.screenshot({ path: OUT + out, clip: { x: 0, y: 0, width: c.w, height: c.h } })
  await pg.close()
  console.log(out + ' ' + c.w + 'x' + c.h)
}
await b.close()
