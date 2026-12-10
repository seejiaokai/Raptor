// c322-r5-draw v1 (chat 322, 8 Dec 26) — R5 drawn for his look ([MSQ-S3-BELL] item 6; Fable's R5 of BL2's code read):
// with seven or more squadrons, Admin → Display's preview of his bell has its row of Show buttons run past its edge, and
// the preview cannot be slid (it is a look, not a control). Drawn on the real app (D1625, D1496), at his iPhone's size
// and a desktop's: TODAY as built, then each choice put in the page for the picture only (nothing in the app changes):
//   A — the preview's Show row brings the squadron he opens into view (slides itself; still not a control)
//   B — the preview's Show row wraps onto a second line (the preview only; the real bell still slides, D2321)
//   C — leave it as it is (the real bell's own row, cut at its edge)
//   node scripts/handpass/c322/c322-r5-draw.mjs --url http://localhost:4322 --out D:/raptor-work/322/r5
import { chromium } from '@playwright/test'
import { mkdirSync, existsSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const arg = k => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : null }
const URL = arg('url') || 'http://localhost:4322'
const OUT = arg('out') || 'D:/raptor-work/322/r5'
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
  if (!(await s.page.locator('#sqNew').count())) {
    facts.cats = await s.page.locator('#page-admin button.adm-cat').evaluateAll(bs => bs.map(b => b.textContent.trim().slice(0, 40) + ' | ' + (b.getBoundingClientRect().width > 1)))
    await s.page.screenshot({ path: join(OUT, `${s.size}-no-sqnew.png`) })
    throw new Error('no + New squadron: ' + JSON.stringify(facts.cats))
  }
  await s.page.click('#sqNew'); await sleep(400)
  await s.page.fill('#sqNewNum', num)
  const opts = await s.page.locator('#sqNewAdmin option').allTextContents()
  facts.adminOptions = opts
  // Saber (ad) is a master admin: his bell shows every squadron (state/bellsqn.ts bellSquadrons), whoever its first
  // admin; he is not offered as one, so Hunter (142's admin) takes each
  const first = opts.find(o => /Hunter/.test(o)) || opts[1]
  await s.page.locator('#sqNewAdmin').selectOption({ label: first })
  await s.page.click('#sqNewSave'); await sleep(900)
}
const previewFacts = s => s.page.evaluate(() => {
  const row = document.querySelector('[data-testid="display-preview"] .bl-sqns')
  if (!row) return null
  const r = row.getBoundingClientRect()
  const chips = [...row.querySelectorAll('.fchip')].map(b => { const c = b.getBoundingClientRect(); return { t: b.textContent, left: Math.round(c.left - r.left), right: Math.round(c.right - r.left), cut: c.right > r.right + 0.5 } })
  return { width: Math.round(r.width), scrollWidth: row.scrollWidth, chips }
})
const shotPreview = (s, name) => s.page.locator('.dsp-preview').screenshot({ path: join(OUT, `${s.size}-${name}.png`) })
const shotPage = (s, name) => s.page.screenshot({ path: join(OUT, `${s.size}-${name}-page.png`) })

for (const size of ['P', 'D']) {
  const s = await open(size)
  await toAdmin(s)
  for (const n of NEW) await newSquadron(s, n)
  await cat(s, 'Display')
  const rows = await s.page.locator('[data-testid^="display-row-"]').evaluateAll(rs => rs.map(r => r.getAttribute('data-testid')))
  facts[size] = { rows }
  // TODAY — as built
  await s.page.locator('.dsp-preview').scrollIntoViewIfNeeded(); await sleep(300)
  facts[size].today = await previewFacts(s)
  await shotPreview(s, '1-today'); await shotPage(s, '1-today')
  // TODAY with the last squadron open and slid — its button is past the edge, its change unseen
  const last = s.page.locator('[data-testid^="display-row-"]').last()
  await last.locator('.dsp-rowbtn').click(); await sleep(400)
  await s.page.getByTestId('display-hue').fill('300'); await sleep(400)
  await s.page.locator('.dsp-preview').scrollIntoViewIfNeeded(); await sleep(300)
  facts[size].todayLastOpen = await previewFacts(s)
  await shotPreview(s, '2-today-last-open'); await shotPage(s, '2-today-last-open')
  // A — the row brings the open squadron's button into view (put in the page for the picture only)
  await s.page.evaluate(() => {
    const row = document.querySelector('[data-testid="display-preview"] .bl-sqns')
    const btns = [...row.querySelectorAll('.fchip')]
    const b = btns[btns.length - 1]
    row.scrollLeft = b.offsetLeft + b.offsetWidth - row.clientWidth + 4
  }); await sleep(300)
  facts[size].A = await previewFacts(s)
  await shotPreview(s, '3-A-follows'); await shotPage(s, '3-A-follows')
  // B — the preview's row wraps onto a second line, each line starting under the first button (for the picture only)
  await s.page.evaluate(() => {
    const row = document.querySelector('[data-testid="display-preview"] .bl-sqns')
    row.scrollLeft = 0
    const lbl = row.querySelector('.bl-more')
    const w = Math.ceil(lbl.getBoundingClientRect().width) + 6   // the label and the row's 6px gap
    const st = document.createElement('style'); st.id = 'r5b'
    st.textContent = `#page-admin .bl-preview .bl-sqns{flex-wrap:wrap;overflow:visible;row-gap:6px;padding-left:${w}px}` +
      `#page-admin .bl-preview .bl-sqns > .bl-more{margin-left:-${w}px;min-width:${w - 6}px}`
    document.head.appendChild(st)
  }); await sleep(300)
  facts[size].B = await previewFacts(s)
  await shotPreview(s, '4-B-wraps'); await shotPage(s, '4-B-wraps')
  // THE CARD'S PICTURES — the part in question ringed in red (lesson: one red ring, the rest as the app draws it)
  const ring = (sel, pad = 4) => s.page.evaluate(([sel, pad]) => {
    const e = document.querySelector(sel); const r = e.getBoundingClientRect()
    const d = document.createElement('div'); d.className = 'r5ring'
    Object.assign(d.style, { position: 'fixed', left: (r.left - pad) + 'px', top: (r.top - pad) + 'px', width: (r.width + 2 * pad) + 'px', height: (r.height + 2 * pad) + 'px', border: '3px solid #ff3b30', borderRadius: '12px', zIndex: 99999, pointerEvents: 'none' })
    document.body.appendChild(d)
  }, [sel, pad])
  const unring = () => s.page.evaluate(() => document.querySelectorAll('.r5ring').forEach(e => e.remove()))
  const card = name => s.page.locator('#admDisplay').screenshot({ path: join(OUT, `card-${size}-${name}.png`) })
  // A (the wrap), ringed
  await s.page.locator('.dsp-preview').scrollIntoViewIfNeeded(); await sleep(200)
  await ring('[data-testid="display-preview"] .bl-sqns', 6); await sleep(100)
  // the choices' pictures show the preview alone, on both sizes (a picture shows only what it is about — D1222)
  await s.page.locator('.dsp-preview').screenshot({ path: join(OUT, `card-${size}-A-wraps.png`) })
  await unring()
  // B (follows the open squadron), ringed
  await s.page.evaluate(() => document.getElementById('r5b').remove())
  await s.page.evaluate(() => { const row = document.querySelector('[data-testid="display-preview"] .bl-sqns'); const bs = [...row.querySelectorAll('.fchip')]; const b = bs[bs.length - 1]; row.scrollLeft = b.offsetLeft + b.offsetWidth - row.clientWidth + 4 })
  await sleep(200); await ring('[data-testid="display-preview"] .bl-sqns', 6); await sleep(100)
  await s.page.locator('.dsp-preview').screenshot({ path: join(OUT, `card-${size}-B-follows.png`) })
  await unring()
  // TODAY — 153 open and slid on the left, the preview's row cut at its edge, both ringed
  await s.page.evaluate(() => { document.querySelector('[data-testid="display-preview"] .bl-sqns').scrollLeft = 0 })
  await sleep(200)
  if (size === 'D') { await ring('[data-testid="display-row-153"]', 2); await ring('[data-testid="display-preview"] .bl-sqns', 6) }
  else await ring('[data-testid="display-preview"] .bl-sqns', 6)
  await sleep(100)
  await (size === 'D' ? card('today') : s.page.locator('.dsp-preview').screenshot({ path: join(OUT, `card-${size}-today.png`) }))
  await unring()
  facts[size].errs = s.errs
  await s.ctx.close()
}
writeFileSync(join(OUT, 'facts.json'), JSON.stringify(facts, null, 1))
console.log(JSON.stringify(facts, null, 1).slice(0, 3000))
await browser.close()
