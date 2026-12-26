// c322-r5-look v1 (chat 322, 8 Dec 26) — the LOOK of D3443 (card 155, A as recommended; [MSQ-S3-BELL] item 6): the
// BUILT Admin → Display preview with eight squadrons, beside its drawing (c322-r5-draw.mjs, the wrap put in the page
// for the picture). At his iPhone's size and a desktop's it: makes the six squadrons on Admin → Squadrons; opens Display;
// measures every Show button against the drawing's measured places (left, line), "Show" level with the first line, the
// foot's height; slides 153 to pink and checks the preview's 153 wears it; opens the real bell and checks its row is
// still one sliding row; pictures the preview, the whole page and the real bell's foot. Prints a table; exit 1 on a
// difference over 2px or any error.
//   node scripts/handpass/c322/c322-r5-look.mjs --url http://localhost:4322 --out D:/raptor-work/322/r5-look --drawn D:/raptor-work/322/r5/facts.json
import { chromium } from '@playwright/test'
import { mkdirSync, existsSync, writeFileSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const arg = k => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : null }
const URL = arg('url') || 'http://localhost:4322'
const OUT = arg('out') || 'D:/raptor-work/322/r5-look'
const DRAWN = JSON.parse(readFileSync(arg('drawn') || 'D:/raptor-work/322/r5/facts.json', 'utf8'))
mkdirSync(OUT, { recursive: true })
const sleep = ms => new Promise(r => setTimeout(r, ms))
const SIZES = {
  P: { viewport: { width: 402, height: 874 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true },
  D: { viewport: { width: 1536, height: 864 }, deviceScaleFactor: 2 },
}
const NEW = ['143', '145', '150', '151', '152', '153']
const CHROMIUM = process.env.CHROMIUM_PATH || '/opt/pw-browsers/chromium'
const browser = await chromium.launch(existsSync(CHROMIUM) ? { executablePath: CHROMIUM } : {})
const facts = {}
const fails = []

async function open(size) {
  const ctx = await browser.newContext(SIZES[size])
  const page = await ctx.newPage()
  const errs = []
  page.on('pageerror', e => errs.push(String(e)))
  page.on('console', m => { if (m.type() === 'error') errs.push(m.text()) })
  await page.goto(URL + '/?fresh=1')
  await page.fill('#luser', 'ad'); await page.fill('#lpass', 'a')
  await page.click('#loginForm button[type=submit]')
  await page.waitForSelector('#vWeek .day', { state: 'attached' }); await sleep(500)
  return { ctx, page, errs, size }
}
async function toAdmin(s) {
  const { page } = s
  if (await page.locator('#topnav a[data-page="admin"]').isVisible()) await page.click('#topnav a[data-page="admin"]')
  else { await page.click('#burger'); await sleep(300); await page.locator('#drawerNav a[data-page="admin"]').click() }
  await page.waitForFunction(() => window.CURPAGE === 'admin'); await sleep(400)
}
async function cat(s, name) {
  const back = s.page.locator('#page-admin .adm-back').locator('visible=true')
  if (await back.count()) { await back.first().click(); await sleep(400) }
  await s.page.locator('#page-admin button.adm-cat', { hasText: new RegExp('^\\s*' + name) }).locator('visible=true').first().click(); await sleep(500)
}
async function newSquadron(s, num) {
  await cat(s, 'Squadrons')
  await s.page.click('#sqNew'); await sleep(400)
  await s.page.fill('#sqNewNum', num)
  const opts = await s.page.locator('#sqNewAdmin option').allTextContents()
  await s.page.locator('#sqNewAdmin').selectOption({ label: opts.find(o => /Hunter/.test(o)) })
  await s.page.click('#sqNewSave'); await sleep(900)
}
// every button's place in the row's own frame (as the drawing measured: left from the row's left), its line, and
// "Show" against the first line
const measure = (s, sel) => s.page.evaluate(sel => {
  const row = document.querySelector(sel)
  const r = row.getBoundingClientRect()
  const lbl = row.querySelector('.bl-more').getBoundingClientRect()
  const chips = [...row.querySelectorAll('.fchip')].map(b => { const x = b.getBoundingClientRect(); return { t: b.textContent, left: Math.round(x.left - r.left), right: Math.round(x.right - r.left), top: Math.round(x.top - r.top), mid: x.top + x.height / 2 - r.top, colour: getComputedStyle(b).color } })
  const foot = row.closest('.bl-foot').getBoundingClientRect()
  const list = row.closest('.bell-list').getBoundingClientRect()
  return { width: Math.round(r.width), scrollWidth: row.scrollWidth, label: { left: Math.round(lbl.left - r.left), mid: lbl.top + lbl.height / 2 - r.top }, chips, footH: Math.round(foot.height), listRight: Math.round(list.right - r.left) }
}, sel)

for (const size of ['P', 'D']) {
  const s = await open(size)
  await toAdmin(s)
  for (const n of NEW) await newSquadron(s, n)
  await cat(s, 'Display')
  const pre = '[data-testid="display-preview"] .bl-sqns'
  const built = await measure(s, pre)
  const drawn = DRAWN[size].B // the wrap, as the drawing measured it (named B in its facts: the card's A)
  const lines = [...new Set(built.chips.map(c => c.top))]
  const rows = []
  for (const d of drawn.chips) {
    const b = built.chips.find(c => c.t === d.t)
    const dl = Math.abs(b.left - d.left)
    rows.push({ t: d.t, drawnLeft: d.left, builtLeft: b.left, line: lines.indexOf(b.top) + 1, diff: dl })
    if (dl > 2) fails.push(`${size} ${d.t}: left ${b.left} against the drawing's ${d.left}`)
    if (b.right > built.listRight) fails.push(`${size} ${d.t}: past the preview's edge`)
  }
  // the drawing's lines: where its left returns to the first button's, a new line starts
  const drawnLines = drawn.chips.reduce((a, c, i) => a + (i > 0 && c.left === drawn.chips[0].left ? 1 : 0), 1)
  if (lines.length !== drawnLines) fails.push(`${size}: ${lines.length} lines built, ${drawnLines} drawn`)
  const lblOff = Math.abs(built.label.mid - built.chips[0].mid)
  if (lblOff > 2) fails.push(`${size}: "Show" ${lblOff.toFixed(1)}px off the first line's middle`)
  facts[size] = { built, rows, lines: lines.length, drawnLines, labelOffFirstLine: +lblOff.toFixed(1) }
  await s.page.locator('.dsp-preview').screenshot({ path: join(OUT, `${size}-preview.png`) })
  await s.page.screenshot({ path: join(OUT, `${size}-page.png`) })
  // 153 opened and slid to pink: the preview's 153 wears it (the colour past the old edge now shows)
  await s.page.locator('[data-testid="display-row-153"] .dsp-rowbtn').click(); await sleep(400)
  const hue = s.page.getByTestId('display-hue')
  await hue.focus()
  for (let i = 0; i < 40; i++) await s.page.keyboard.press('ArrowRight')
  await sleep(300)
  const after = await measure(s, pre)
  const c153 = after.chips.find(c => c.t === '153')
  const before153 = built.chips.find(c => c.t === '153')
  facts[size].slid153 = { before: before153.colour, after: c153.colour, inSight: c153.right <= after.listRight }
  if (c153.colour === before153.colour) fails.push(`${size}: the preview's 153 did not take the slide`)
  await s.page.locator('.dsp-preview').screenshot({ path: join(OUT, `${size}-preview-153-slid.png`) })
  await s.page.keyboard.press('Escape'); await sleep(300)
  // the real bell: still one sliding row (D2321)
  await s.page.locator('.bellbtn:visible').first().click(); await sleep(500)
  const real = await measure(s, '[data-testid="bell-show"]')
  const realLines = new Set(real.chips.map(c => c.top)).size
  facts[size].realBell = { lines: realLines, slides: real.scrollWidth > real.width + 1, footH: real.footH }
  if (realLines !== 1 || !(real.scrollWidth > real.width + 1)) fails.push(`${size}: the real bell's row no longer one sliding row`)
  await s.page.locator('[data-testid="bell-list"]').screenshot({ path: join(OUT, `${size}-real-bell.png`) })
  facts[size].errs = s.errs
  if (s.errs.length) fails.push(`${size}: ${s.errs.length} console or page errors`)
  await s.ctx.close()
}
await browser.close()
facts.fails = fails
writeFileSync(join(OUT, 'facts.json'), JSON.stringify(facts, null, 1))
for (const size of ['P', 'D']) {
  const f = facts[size]
  console.log(`${size}: ${f.lines} lines (drawn ${f.drawnLines}); "Show" ${f.labelOffFirstLine}px off line 1; foot ${f.built.footH}px; real bell ${f.realBell.lines} line, slides ${f.realBell.slides}; 153 slid ${f.slid153.before} -> ${f.slid153.after}`)
  console.table(f.rows)
}
console.log(fails.length ? 'DIFFERENCES:\n' + fails.join('\n') : 'no difference over 2px; no errors')
process.exit(fails.length ? 1 : 0)
