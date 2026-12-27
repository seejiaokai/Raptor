/* Cards 123 and 124 — BL2's two open questions (the step-0 read's F7 and F6; F6 was card 107), drawn on the real
   running app (chat A296, 5 Dec 26; D1625, D853: pictures of the built page, the place marked). Nothing here is built:
   Reset is drawn into the page beside Save in the app's own button (the approved drawing e3g2 has it there), and the
   refusal of B is the app's own grey "Blocked:" note, raised through the probe bridge's toast.

   Run from raptor-port/ against a served build of claude/msq-s3-bell-next:
     npx vite preview --port 4296 --strictPort
     S3_ORIGIN=http://localhost:4296/ node docs/mock/2026-12-05-s3-display-cards/draw.cjs
   Pictures (12x-*.png) go into page/img/, which the questions page serves; run.log into this folder. */
const path = require('path')
const fs = require('fs')
const { chromium, webkit } = require('playwright')

const ORIGIN = process.env.S3_ORIGIN || 'http://localhost:4296/'
const OUT = __dirname
const IMG = path.join(__dirname, "page", "img") /* the pictures the questions page serves */
const CHROMIUM = process.env.CHROMIUM_PATH || '/opt/pw-browsers/chromium'
const launchOptions = fs.existsSync(CHROMIUM) ? { executablePath: CHROMIUM } : {}
fs.mkdirSync(IMG, { recursive: true })
for (const f of fs.readdirSync(IMG)) if (/^12[34]-.*\.png$/.test(f)) fs.unlinkSync(path.join(IMG, f))
const LOG = []
const log = (...a) => { const s = a.map(x => (typeof x === 'string' ? x : JSON.stringify(x))).join(' '); LOG.push(s); console.log(s) }
const fail = m => { throw new Error('PREMISE FAILED: ' + m) }

const DEVICES = {
  desk: { name: 'desktop', engine: chromium, ctx: { viewport: { width: 1536, height: 864 }, deviceScaleFactor: 2 } },
  phone: { name: 'phone', engine: webkit, ctx: { viewport: { width: 402, height: 874 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true } },
}

const MARK_CSS = `
.a296-mark{outline:2px solid #ff2d95 !important;outline-offset:3px;position:relative}
.a296-tag{position:absolute;top:-12px;left:-6px;z-index:9;background:#ff2d95;color:#fff;font:700 10px/1 system-ui,-apple-system,'Segoe UI',sans-serif;
  padding:3px 6px;border-radius:6px;letter-spacing:.02em;pointer-events:none;white-space:nowrap;text-transform:none}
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
  log(`[${dev.name}] signed in as ad (Saber); squadron button reads "${(await page.textContent('#sqnMenuBtn')).trim()}"`)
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
  const rows = await page.$$eval('.dsp-row', rs => rs.map(r => r.querySelector('.bl-sqn')?.textContent))
  log(`  on Admin → Display; rows: ${rows.join(', ')}`)
  if (!rows.includes('149')) fail('no 149 row')
}

const row = n => `[data-testid="display-row-${n}"]`
async function openRow(page, n) {
  if (!(await page.isVisible(`${row(n)}.open`))) await page.click(`${row(n)} .dsp-rowbtn`)
  await page.waitForSelector(`${row(n)}.open [data-testid="display-hue"]`)
}
async function slide(page, testid, v) {
  await page.evaluate(([t, v]) => {
    const el = document.querySelector(`.dsp-row.open [data-testid="${t}"]`)
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, String(v))
    el.dispatchEvent(new Event('input', { bubbles: true }))
    el.dispatchEvent(new Event('change', { bubbles: true }))
  }, [testid, v])
  await page.waitForTimeout(150)
}
const state = page => page.evaluate(() => {
  const r = document.querySelector('.dsp-row.open')
  const sw = sel => sel && getComputedStyle(sel).backgroundColor
  return {
    open: r?.dataset.unit || null,
    hue: r?.querySelector('[data-testid="display-hue"]')?.value,
    light: r?.querySelector('[data-testid="display-light"]')?.value,
    swatch: sw(r?.querySelector('.dsp-swatch')),
    saveDisabled: r?.querySelector('[data-testid="display-save"]')?.disabled,
  }
})
async function mark(page, sel, tag) {
  await page.evaluate(([sel, tag]) => {
    const el = document.querySelector(sel)
    if (!el) throw new Error('no ' + sel)
    el.classList.add('a296-mark')
    const t = document.createElement('span'); t.className = 'a296-tag'; t.textContent = tag; el.appendChild(t)
  }, [sel, tag])
}
const unmark = page => page.evaluate(() => {
  document.querySelectorAll('.a296-tag').forEach(t => t.remove())
  document.querySelectorAll('.a296-mark').forEach(e => e.classList.remove('a296-mark'))
})
/* Reset, drawn beside Save in the app's own plain button (e3g2: "Save" primary, "Reset" plain) */
const drawReset = page => page.evaluate(() => {
  const acts = document.querySelector('.dsp-row.open .acc-acts')
  if (!acts.querySelector('.a296-reset')) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'abtn a296-reset'; b.textContent = 'Reset'; acts.appendChild(b)
  }
})
/* a panel picture keeps 16px round the panel, so a mark's tag at its edge is never cut; a whole-screen picture is cut to
   the part the question is about (h: the height kept, from the top; the desktop also to the left 1240, the panel's end) */
async function shot(page, dev, name, sel, h) {
  const file = path.join(IMG, `${name}-${dev.name}.png`)
  if (sel) {
    const el = await page.$(sel)
    await el.scrollIntoViewIfNeeded()
    await page.waitForTimeout(150)
    const b = await el.boundingBox()
    const vw = dev.ctx.viewport.width
    const x = Math.max(0, b.x - 16), y = Math.max(0, b.y - 16)
    await page.screenshot({ path: file, clip: { x, y, width: Math.min(vw, b.x + b.width + 16) - x, height: b.height + 32 } })
  } else {
    const vw = dev.ctx.viewport.width, vh = dev.ctx.viewport.height
    await page.screenshot({ path: file, clip: { x: 0, y: 0, width: dev.name === 'desktop' ? 1240 : vw, height: Math.min(vh, h || vh) } })
  }
  log(`  picture ${path.basename(file)}`)
}
const PANEL = '#admDisplay'

async function card123(dev) {
  log(`\n== card 123 (Reset) on the ${dev.name}`)
  const { browser, page } = await newPage(dev)
  await goDisplay(page, dev)
  await openRow(page, '149')
  const gold = await state(page)
  log('  149 opened, nothing saved:', gold)
  if (!gold.saveDisabled) fail('Save not greyed on opening')
  /* A, after the press: 149 back on the colour it started on, saved — on a fresh page that is just 149 opened, Save greyed */
  await drawReset(page)
  await mark(page, `${row(149)} .dsp-rowbtn`, 'gold again, kept')
  await shot(page, dev, '123-A-after', PANEL)
  await unmark(page)
  /* before: 149 saved green "last week" — slid and saved through the built page */
  await slide(page, 'display-hue', 140)
  await page.click(`${row(149)} [data-testid="display-save"]`)
  await page.waitForTimeout(300)
  await page.click(`${row(149)} .dsp-rowbtn`)
  await openRow(page, '149')
  const green = await state(page)
  log('  149 saved green, opened again:', green)
  if (!green.saveDisabled) fail('Save not greyed after Save')
  await drawReset(page)
  await mark(page, `${row(149)} .a296-reset`, 'Reset (not built)')
  await shot(page, dev, '123-0-before', PANEL)
  await unmark(page)
  /* B, after the press: the sliders and preview go back to gold, Save waiting */
  await slide(page, 'display-hue', gold.hue)
  await slide(page, 'display-light', gold.light)
  const b = await state(page)
  log('  B: slid back to the starting colour, not saved:', b)
  if (b.saveDisabled) fail('Save greyed in B')
  await mark(page, `${row(149)} [data-testid="display-save"]`, 'kept only on Save')
  await shot(page, dev, '123-B-after', PANEL)
  await browser.close()
}

async function card124(dev) {
  log(`\n== card 124 (a slid colour at a squadron pick) on the ${dev.name}`)
  const { browser, page } = await newPage(dev)
  await goDisplay(page, dev)
  await openRow(page, '149')
  await slide(page, 'display-hue', 140)
  const s = await state(page)
  log('  149 slid towards green, not saved:', s)
  if (s.saveDisabled) fail('Save greyed after a slide')
  await mark(page, `${row(149)} [data-testid="display-save"]`, 'not pressed')
  await shot(page, dev, '124-0-slid', PANEL)
  await unmark(page)
  /* the pick at the top */
  await page.click('#sqnMenuBtn')
  await page.waitForSelector('#sqnMenu .sqm-row[data-unit="u149"]', { state: 'visible' })
  await page.waitForTimeout(250)
  await mark(page, '#sqnMenu .sqm-row[data-unit="u149"]', 'picks 149')
  await shot(page, dev, '124-1-pick', null, dev.name === 'desktop' ? 520 : 600)
  await unmark(page)
  /* B: the pick refused — the menu stays on 142, the app's grey "Blocked:" note (his 26 Nov words, D2731 Q4) */
  await page.keyboard.press('Escape')
  await page.waitForTimeout(250)
  const okToast = await page.evaluate(() => typeof window.toast === 'function')
  if (!okToast) fail('no toast on the probe bridge')
  await page.evaluate(() => window.toast('Blocked: save your colour change or slide it back, then pick 149.', 'blocked'))
  await page.waitForTimeout(400)
  await shot(page, dev, '124-B-refused')
  await page.evaluate(() => document.getElementById('toastEl')?.remove())
  /* A: the pick goes through; the slide is dropped, its row closed, 149 gold as last saved, no note */
  await page.click('#sqnMenuBtn')
  await page.waitForSelector('#sqnMenu .sqm-row[data-unit="u149"]', { state: 'visible' })
  await page.click('#sqnMenu .sqm-row[data-unit="u149"]')
  await page.waitForTimeout(600)
  const bar = (await page.textContent('#sqnMenuBtn')).trim()
  const today = await state(page)
  log(`  picked: the squadron button reads "${bar}"; today's build leaves the page as it was:`, today)
  await shot(page, dev, '124-today-after-pick', null, dev.name === 'desktop' ? 520 : 760)
  if (today.open) await page.click(`${row(149)} .dsp-rowbtn`) /* what A does by itself: the slide dropped */
  await page.waitForTimeout(300)
  const a = await state(page)
  log('  A: row closed, slide dropped:', a)
  await mark(page, `${row(149)} .dsp-rowbtn`, 'gold, as last saved')
  await mark(page, '#sqnMenuBtn', 'now 149')
  await shot(page, dev, '124-A-after', null, dev.name === 'desktop' ? 520 : 460)
  await browser.close()
}

;(async () => {
  try {
    for (const k of ['desk', 'phone']) { await card123(DEVICES[k]); await card124(DEVICES[k]) }
    log('\nDONE')
  } catch (e) { log('FAILED:', e.message); process.exitCode = 1 }
  fs.writeFileSync(path.join(OUT, 'run.log'), LOG.join('\n') + '\n')
})()
