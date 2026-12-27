// k-90 v1 - card 90, a look for his iPhone (P-F2: a finger on the armed "Delete Forge?" card's words, over the SANS
// chip, must not pick SANS). No new presses here: it marks the picture walker P's own probe took on the frozen build of
// e5d20732a (scripts/handpass/n244/p/p-probe3.mjs, run unchanged with P_DIST / P_BUNDLE / P_OUT, WebKit at his iPhone's
// 402x874 x3, touch): case A, Hunter (142's admin) on Forge's existing posting's sheet, Delete picked, Post out pressed,
// the card up; a touch tap at the middle of the SANS chip (112, 661 - under the card's words); the picture taken after
// the tap settled (Delete still lit, the card still up, SANS not picked). This script cuts it to the sheet and draws
// the finger's place and a label on a plain page over it, captured at the same density: c90-look-p.
// node docs/mock/2026-12-05-msq-s2-u6c-show/k-90.mjs   (from raptor-port/)
import { readFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { webkit } from '../../../scripts/drawcheck/lib.mjs'
const HERE = dirname(fileURLToPath(import.meta.url))
const SRC = process.env.K90_SRC || 'C:/Users/User/AppData/Local/Temp/claude/s/099075792924/scratchpad/show/raw/p/P1-7A-webkit-card-words.png'
const src = 'data:image/png;base64,' + readFileSync(SRC).toString('base64')
const TOP = 530, H = 340, FX = 112, FY = 661 /* css pixels of the 402-wide screen */
const b = await webkit.launch()
const ctx = await b.newContext({ viewport: { width: 402, height: H + 70 }, deviceScaleFactor: 3 })
const p = await ctx.newPage()
await p.setContent(`<body style="margin:0;background:#0b0e12;font:600 13px -apple-system,Arial,sans-serif">
<div id="c" style="position:relative;width:402px;height:${H}px;overflow:hidden">
  <img src="${src}" style="position:absolute;left:0;top:${-TOP}px;width:402px">
  <div style="position:absolute;left:${FX - 16}px;top:${FY - TOP - 16}px;width:32px;height:32px;border-radius:50%;border:3px solid #f43f5e;background:rgba(244,63,94,.18)"></div>
</div>
<div style="padding:8px 10px;color:#9ad7e8;background:#0b0e12"><span style="color:#fb7185">Red circle:</span> put your finger here, on the card's words. The SANS button sits under the card at this spot.<br><br>After the tap: Delete still picked, the card still up, SANS not picked.</div>
</body>`)
await p.waitForTimeout(300)
await p.locator('body').screenshot({ path: resolve(HERE, 'c90-look-p.png') })
await b.close()
console.log('wrote c90-look-p.png')
