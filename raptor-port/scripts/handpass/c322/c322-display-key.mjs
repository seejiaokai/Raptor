// c322-display-key v1 (chat 322, 8 Dec 26) — the LOOK of BL2's code-check fix (item 3a of [MSQ-S3-BELL]): Admin → Display
// is now keyed by whether it is on screen (ui/AdminPage.tsx) in place of the effect that closed an open squadron a render
// late. Nothing drawn should change: a slide not saved is still dropped on leaving Display (his D3400), and everything
// else on the page behaves as before. Two frozen builds side by side: NEW (the fix) and OLD (the branch tip before it).
//   node scripts/handpass/c322/c322-display-key.mjs --new http://localhost:4322 --old http://localhost:4323 --out <folder on D>
// Orders walked, each on a phone (402, touch) and a desktop (1536), each build:
//   L1 slide, then another Admin page, then back to Display — the row closed, the swatch on its starting colour
//   L2 (phone) slide, then ‹ back to the category list, then Display again — the same
//   L3 slide, then Save, then another page and back — the saved colour kept (the key must not lose a SAVED colour)
//   L4 slide, stay on Display (no leaving) — the row stays open with the slide (the key must not drop it while shown)
import { chromium } from '@playwright/test'
import { mkdirSync, appendFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'

const arg = k => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : null }
const BUILDS = { new: arg('new') || 'http://localhost:4322', old: arg('old') || 'http://localhost:4323' }
const OUT = arg('out') || 'D:/raptor-work/322/walks/2026-12-08-msq-s3-display-key'
mkdirSync(OUT, { recursive: true })
const LOG = join(OUT, 'walk.jsonl')
const sleep = ms => new Promise(r => setTimeout(r, ms))
let pass = 0, fail = 0
const check = (id, ok, data = {}) => { ok ? pass++ : fail++; const l = { id, verdict: ok ? 'PASS' : 'FAIL', ...data }; appendFileSync(LOG, JSON.stringify(l) + '\n'); console.log(`${l.verdict.padEnd(5)} ${id} ${JSON.stringify(data).slice(0, 240)}`) }
const SIZES = {
  P: { viewport: { width: 402, height: 874 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true },
  D: { viewport: { width: 1536, height: 864 }, deviceScaleFactor: 1 },
}
const CHROMIUM = process.env.CHROMIUM_PATH || '/opt/pw-browsers/chromium'   // the repo's fallback, as playwright.config.ts
const browser = await chromium.launch(existsSync(CHROMIUM) ? { executablePath: CHROMIUM } : {})

async function open(build, size) {
  const ctx = await browser.newContext(SIZES[size])
  const page = await ctx.newPage()
  const errs = []
  page.on('pageerror', e => errs.push(String(e)))
  page.on('console', m => { if (m.type() === 'error') errs.push(m.text()) })
  page.on('response', r => { if (r.status() >= 400) errs.push(`${r.status()} ${r.url()}`) })
  await page.goto(BUILDS[build] + '/?fresh=1')
  await page.fill('#luser', 'ad'); await page.fill('#lpass', 'a')
  await page.click('#loginForm button[type=submit]')
  await page.waitForSelector('#vWeek .day', { state: 'attached' }); await sleep(500)
  return { ctx, page, errs, build, size }
}
async function toAdmin(s) {
  const { page } = s
  if (await page.locator('#topnav a[data-page="admin"]').isVisible()) await page.click('#topnav a[data-page="admin"]')
  else { await page.click('#burger'); await sleep(300); await page.locator('#drawerNav a[data-page="admin"]').click() }
  await page.waitForFunction(() => window.CURPAGE === 'admin'); await sleep(400)
}
const cat = async (s, name) => { await s.page.locator('#page-admin button.adm-cat', { hasText: new RegExp('^\\s*' + name) }).locator('visible=true').first().click(); await sleep(500) }
const back = async s => { await s.page.locator('#page-admin .adm-back').locator('visible=true').first().click(); await sleep(400) }
const firstRow = s => s.page.locator('[data-testid^="display-row-"]').first()
const look = s => s.page.evaluate(() => {
  const r = document.querySelector('[data-testid^="display-row-"]')
  const chip = r && r.querySelector('.bl-sqn')
  return { open: !!(r && r.classList.contains('open')), worn: chip ? getComputedStyle(chip).getPropertyValue('--sqc').trim() : null,
    hue: document.querySelector('[data-testid="display-hue"]') ? +document.querySelector('[data-testid="display-hue"]').value : null }
})
const shot = (s, name) => s.page.locator('#page-admin').screenshot({ path: join(OUT, `${s.build}-${s.size}-${name}.png`) })
async function slideOpen(s) {
  await firstRow(s).locator('.dsp-rowbtn').click(); await sleep(400)
  await s.page.getByTestId('display-hue').fill('120'); await sleep(300)
}

for (const build of ['new', 'old']) for (const size of ['P', 'D']) {
  const s = await open(build, size)
  const id = `${build}-${size}`
  await toAdmin(s); await cat(s, 'Display')
  const start = await look(s)
  await shot(s, '0-display')
  // L1 — another Admin page and back
  await slideOpen(s)
  const slid = await look(s)
  check(`${id} L1 the slide shows before leaving`, slid.open && slid.worn !== start.worn, { start, slid })
  await shot(s, 'L1-slid')
  if (size === 'P') { await back(s); await cat(s, 'Data'); await back(s) } else await cat(s, 'Data')
  await cat(s, 'Display')
  const after = await look(s)
  check(`${id} L1 back on Display: closed, starting colour`, !after.open && after.worn === start.worn, { after })
  await shot(s, 'L1-back')
  // L2 — phone only: ‹ to the category list and in again
  if (size === 'P') {
    await slideOpen(s)
    await back(s); await cat(s, 'Display')
    const a2 = await look(s)
    check(`${id} L2 ‹ then Display again: closed, starting colour`, !a2.open && a2.worn === start.worn, { a2 })
    await shot(s, 'L2-back')
  }
  // L4 — a slide stays while Display stays on screen (a re-render of the Admin page keeps it)
  await slideOpen(s)
  await s.page.evaluate(() => window.dispatchEvent(new Event('resize'))); await sleep(400)
  const a4 = await look(s)
  check(`${id} L4 staying on Display keeps the slide open`, a4.open && a4.hue === 120 && a4.worn === slid.worn, { a4 })
  await shot(s, 'L4-staying')
  // L3 — Save, then away and back: the saved colour kept
  await s.page.getByTestId('display-save').click(); await sleep(400)
  if (size === 'P') { await back(s); await cat(s, 'Data'); await back(s) } else await cat(s, 'Data')
  await cat(s, 'Display')
  const a3 = await look(s)
  check(`${id} L3 saved colour kept after leaving`, !a3.open && a3.worn === slid.worn, { a3 })
  await shot(s, 'L3-saved-back')
  check(`${id} no errors`, s.errs.length === 0, { errs: s.errs.slice(0, 5) })
  await s.ctx.close()
}
await browser.close()
console.log(`\n${pass} passed, ${fail} failed → ${OUT}`)
process.exit(fail ? 1 : 0)
