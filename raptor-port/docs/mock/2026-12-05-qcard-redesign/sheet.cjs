/* Side-by-side sheets of draw.cjs's pictures — today beside A, B and C, one sheet a scene and size, crops and whole
   screens — for the host's own look. The single pictures stay the ones to put to him (a sheet blurs on a phone).
   node docs/mock/2026-12-05-qcard-redesign/sheet.cjs */
const path = require('path')
const fs = require('fs')
const { chromium } = require('playwright')
const CHROMIUM = process.env.CHROMIUM_PATH || '/opt/pw-browsers/chromium'
const launchOptions = fs.existsSync(CHROMIUM) ? { executablePath: CHROMIUM } : {}
const NAMES = { today: 'Today', A: 'A — Panel', B: 'B — Night', C: 'C — Stack' }
const SETS = [['discard', 'desktop'], ['discard', 'phone'], ['close', 'desktop'], ['close', 'phone'], ['discard', 'desktop125']]
;(async () => {
  const browser = await chromium.launch(launchOptions)
  const page = await (await browser.newContext({ viewport: { width: 1800, height: 900 }, deviceScaleFactor: 1 })).newPage()
  for (const [scene, dev] of SETS) for (const kind of ['-crop', '']) {
    const cells = Object.keys(NAMES).map(v => {
      const f = path.join(__dirname, `${v}-${scene}-${dev}${kind}.png`)
      if (!fs.existsSync(f)) throw new Error('missing ' + f)
      return `<figure><figcaption>${NAMES[v]}</figcaption><img src="data:image/png;base64,${fs.readFileSync(f).toString('base64')}"></figure>`
    }).join('')
    await page.setContent(`<body style="margin:0;background:#000;font:600 15px system-ui;color:#fff"><div id="s" style="display:flex;gap:10px;padding:10px;width:1780px;box-sizing:border-box">
      <style>figure{margin:0;flex:1 1 0;min-width:0}figcaption{padding:0 0 6px}img{width:100%;display:block}</style>${cells}</div></body>`)
    await page.waitForFunction(() => [...document.images].every(i => i.complete && i.naturalWidth > 0))
    const out = `sheet-${scene}-${dev}${kind || '-whole'}.png`
    await page.locator('#s').screenshot({ path: path.join(__dirname, out) })
    console.log(out)
  }
  await browser.close()
})()
