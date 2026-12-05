/* Card 125 — D3360's open point (D2611): the view switch, a bell line, Undo and Redo, which also can leave a slid,
   unsaved colour open on Admin → Display — do they drop it as the squadron pick does (D3360)? Drawn on the real running
   app (chat 298, 5 Dec 26; D1625, D853), and what today's build does at the view switch measured, not supposed.

   Run from raptor-port/ against a served build of claude/msq-s3-bell-next:
     npx vite preview --port 4298 --strictPort
     S3_ORIGIN=http://localhost:4298/ node docs/mock/2026-12-05-s3-display-cards/draw-125.cjs
   Pictures (125-*.png) go into page/img/; run-125.log into this folder. */
const path = require('path')
const fs = require('fs')
const { chromium, webkit } = require('playwright')

const ORIGIN = process.env.S3_ORIGIN || 'http://localhost:4298/'
const OUT = __dirname
const IMG = path.join(__dirname, 'page', 'img')
const CHROMIUM = process.env.CHROMIUM_PATH || '/opt/pw-browsers/chromium'
const launchOptions = fs.existsSync(CHROMIUM) ? { executablePath: CHROMIUM } : {}
fs.mkdirSync(IMG, { recursive: true })
for (const f of fs.readdirSync(IMG)) if (/^125-.*\.png$/.test(f)) fs.unlinkSync(path.join(IMG, f))
const LOG = []
const log = (...a) => { const s = a.map(x => (typeof x === 'string' ? x : JSON.stringify(x))).join(' '); LOG.push(s); console.log(s) }
const fail = m => { throw new Error('PREMISE FAILED: ' + m) }

const DEVICES = {
  desk: { name: 'desktop', engine: chromium, ctx: { viewport: { width: 1536, height: 864 }, deviceScaleFactor: 2 } },
  phone: { name: 'phone', engine: webkit, ctx: { viewport: { width: 402, height: 874 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true } },
}
const MARK_CSS = `
.c125-mark{outline:2px solid #ff2d95 !important;outline-offset:2px;position:relative}
.c125-tag{position:absolute;top:calc(100% + 6px);left:50%;transform:translateX(-50%);z-index:99;background:#ff2d95;color:#fff;
  font:700 10px/1 system-ui,-apple-system,'Segoe UI',sans-serif;padding:3px 6px;border-radius:6px;pointer-events:none;white-space:nowrap;text-transform:none;letter-spacing:.02em}
`
async function newPage(dev) {
  const browser = await dev.engine.launch(launchOptions)
  const ctx = await browser.newContext(dev.ctx)
  const page = await ctx.newPage()
  page.on('console', m => { if (m.type() === 'error') log(`[${dev.name}] CONSOLE ERROR:`, m.text()) })
  page.on('pageerror', e => log(`[${dev.name}] PAGE ERROR:`, e.message))
  page.on('response', r => { if (r.status() >= 400) log(`[${dev.name}] HTTP ${r.status()}:`, r.url()) })
  await page.goto(ORIGIN)
  await page.fill('#luser', 'ad')
  await page.fill('#lpass', 'a')
  await page.click('#loginForm button[type=submit]')
  await page.waitForSelector('#sqnMenuBtn', { state: 'visible', timeout: 20000 })
  await page.addStyleTag({ content: MARK_CSS })
  return { browser, page }
}
async function goDisplay(page, dev) {
  if (dev.name === 'phone') {
    await page.click('#burger')
    await page.waitForSelector('#drawerNav a[data-page="admin"]', { state: 'visible', timeout: 4000 })
    await page.click('#drawerNav a[data-page="admin"]')
  } else {
    await page.click('#topnav a[data-page="admin"]')
  }
  await page.waitForSelector('#page-admin.on', { timeout: 20000 })
  await page.click('.adm-cat:has-text("Display")')
  await page.waitForSelector('[data-testid="display-page"]', { state: 'visible' })
  await page.waitForTimeout(400)
}
const row = n => `[data-testid="display-row-${n}"]`
async function slideGreen(page) {
  await page.click(`${row(149)} .dsp-rowbtn`)
  await page.waitForSelector(`${row(149)}.open [data-testid="display-hue"]`)
  await page.evaluate(() => {
    const el = document.querySelector('.dsp-row.open [data-testid="display-hue"]')
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, '140')
    el.dispatchEvent(new Event('input', { bubbles: true }))
    el.dispatchEvent(new Event('change', { bubbles: true }))
  })
  await page.waitForTimeout(200)
}
const state = page => page.evaluate(() => {
  const r = document.querySelector('.dsp-row.open')
  const pg = document.querySelector('.page.on')?.id || null
  return { page: pg, open: r?.dataset.unit || null, save: r ? !r.querySelector('[data-testid="display-save"]').disabled : null,
    badge: document.getElementById('roleBadge')?.textContent?.trim() || null,
    undo: !document.getElementById('undoBtn')?.disabled, redo: !document.getElementById('redoBtn')?.disabled }
})
/* a mark drawn over the page (fixed, at the element's place), so the top bar's clipping never cuts its label */
async function mark(page, sel, tag) {
  await page.evaluate(([sel, tag]) => {
    const el = [...document.querySelectorAll(sel)].find(e => e.getClientRects().length > 0)
    if (!el) throw new Error('no visible ' + sel)
    const b = el.getBoundingClientRect()
    const box = document.createElement('div'); box.className = 'c125-ov'
    box.style.cssText = `position:fixed;left:${b.left - 3}px;top:${b.top - 3}px;width:${b.width + 6}px;height:${b.height + 6}px;border:2px solid #ff2d95;border-radius:10px;z-index:9999;pointer-events:none`
    const t = document.createElement('div'); t.className = 'c125-ov'; t.textContent = tag
    t.style.cssText = `position:fixed;left:${b.left + b.width / 2}px;top:${b.bottom + 7}px;transform:translateX(-50%);z-index:9999;background:#ff2d95;color:#fff;font:700 11px/1 system-ui,-apple-system,'Segoe UI',sans-serif;padding:4px 7px;border-radius:6px;white-space:nowrap;pointer-events:none`
    document.body.append(box, t)
  }, [sel, tag])
}
const unmarkAll = page => page.evaluate(() => document.querySelectorAll('.c125-ov').forEach(t => t.remove()))
async function shot(page, dev, name, h) {
  const file = path.join(IMG, `${name}-${dev.name}.png`)
  const vw = dev.ctx.viewport.width, vh = dev.ctx.viewport.height
  await page.screenshot({ path: file, clip: { x: 0, y: 0, width: vw, height: Math.min(vh, h || vh) } })
  log(`  picture ${path.basename(file)}`)
}

async function card125(dev) {
  log(`\n== card 125 on the ${dev.name}`)
  const { browser, page } = await newPage(dev)
  await goDisplay(page, dev)
  await slideGreen(page)
  const s = await state(page)
  log('  149 slid towards green, not saved:', s)
  if (s.open !== 'u149' || !s.save) fail('149 not open with Save lit')
  /* on a phone the view switch is in the side menu, so it is named in words, not marked */
  const marks = dev.name === 'phone'
    ? [['#undoBtn', 'Undo'], ['#redoBtn', 'Redo'], ['.bellbtn', 'bell']]
    : [['#roleBadge', 'view switch'], ['#undoBtn', 'Undo'], ['#redoBtn', 'Redo'], ['.bellbtn', 'bell']]
  for (const [sel, tag] of marks) await mark(page, sel, tag)
  await shot(page, dev, '125-0-slid', dev.name === 'desktop' ? 560 : 874)
  await unmarkAll(page)
  if (dev.name === 'phone') { await browser.close(); return } /* the view switch measured on the desktop */
  /* today, measured: the view switch pressed with the slide open */
  await page.click('#roleBadge')
  await page.waitForTimeout(800)
  const v = await state(page)
  log('  TODAY — after the view switch:', v)
  await page.click('#roleBadge')
  await page.waitForTimeout(800)
  if (dev.name === 'phone') {
    await page.click('#burger'); await page.waitForTimeout(300)
    const back = await page.$('#drawerNav a[data-page="admin"]')
    if (back) await back.click()
  } else { const a = await page.$('#topnav a[data-page="admin"]'); if (a) await a.click() }
  await page.waitForTimeout(600)
  const back = await state(page)
  log('  TODAY — back to the admin view and Admin:', back)
  await browser.close()
}
;(async () => {
  try {
    for (const k of ['desk', 'phone']) await card125(DEVICES[k])
    log('\nDONE')
  } catch (e) { log('FAILED:', e.message); process.exitCode = 1 }
  fs.writeFileSync(path.join(OUT, 'run-125.log'), LOG.join('\n') + '\n')
})()
