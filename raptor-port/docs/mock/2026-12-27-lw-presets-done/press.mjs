// LW-SILENT-DROPS: the three steps pressed on the real build; what is lost, and what asks. Read only, no change to the app.
import { createRequire } from 'node:module'
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
const root = process.cwd().split('\\').join('/')
const { chromium, webkit, devices } = createRequire(root + '/package.json')('@playwright/test')
const { walkPreview, launchWalk, walkAddress, finishWalk } = await import(pathToFileURL(root + '/scripts/handpass/walk-late.mjs').href)
const OUT = 'D:/raptor-work/603/drops/img/'
mkdirSync(OUT, { recursive: true })
const CH = process.env.CHROMIUM_PATH || '/opt/pw-browsers/chromium'
const preview = walkPreview(), T = id => `[data-testid="${id}"]`, sleep = ms => new Promise(r => setTimeout(r, ms))
const report = []
for (const kind of ['desktop', 'phone']) {
  const phone = kind === 'phone'
  const b = await launchWalk(preview, phone ? webkit : chromium, { headless: true, ...(!phone && existsSync(CH) ? { executablePath: CH } : {}) })
  try {
    const ctx = await b.newContext(phone ? { ...devices['iPhone 13'], viewport: { width: 402, height: 874 }, deviceScaleFactor: 3 } : { viewport: { width: 1536, height: 733 }, deviceScaleFactor: 2 })
    const P = await ctx.newPage(), errs = []
    P.on('pageerror', e => errs.push(String(e).slice(0, 200)))
    const press = async (s, w = 500) => { const l = P.locator(s).filter({ visible: true }).first(); if (phone) await l.tap({ timeout: 20000 }); else await l.click({ timeout: 20000 }); await sleep(w) }
    const shot = n => P.screenshot({ path: `${OUT}${kind}-${n}.png` })
    const card = () => P.evaluate(() => document.querySelector('.askcard')?.innerText ?? null)
    const step = async (name, fn) => { const r = { kind, name }; try { Object.assign(r, await fn()) } catch (e) { r.failed = String(e).slice(0, 260); await shot('fail-' + name) } r.errs = errs.splice(0); report.push(r); console.log(JSON.stringify(r)) }
    await P.goto(walkAddress(b)); await P.waitForSelector('#luser')
    await P.evaluate(() => window.lwSetMemberToday('2026-01-05'))
    await P.fill('#luser', 'ad'); await P.fill('#lpass', 'a'); await P.click('#loginForm button[type=submit]')
    await P.waitForSelector('#vWeek .day', { state: 'attached', timeout: 30000 })
    await P.evaluate(() => { window.lwSetMemberToday('2026-01-05'); window.go('leavewar') })
    await P.waitForSelector('[data-testid^="row-"]', { state: 'attached', timeout: 30000 }); await sleep(900)
    const val = id => P.evaluate(i => document.querySelector(`[data-testid="${i}"]`)?.value ?? null, id)
    const half = async () => { await P.locator(T('evtype-add-name')).fill('Sports Day'); await P.locator(T('evtype-add-short')).fill('SPD'); await sleep(200) }
    const openPresets = async () => {
      const id = await P.evaluate(() => { const c = [...document.querySelectorAll('[data-testid^="event-0-"]')].find(e => !e.textContent.trim() && e.getBoundingClientRect().width > 0 && e.getBoundingClientRect().left > 330); return c?.dataset.testid ?? document.querySelector('[data-testid^="event-0-"]')?.dataset.testid })
      await press(T(id), 700); await press(T('event-edit-types'), 600)
    }
    await step('presets-back', async () => {
      await openPresets(); await half(); await shot('presets-1-typed')
      await press(T('types-back'), 700); const c = await card(); await shot('presets-2-back')
      if (c) await press('.askcard button:has-text("Keep editing")', 500)
      return { card: c, stillTyped: await val('evtype-add-name') }
    })
    await step('presets-done', async () => {
      await press(T('types-done'), 700); const c = await card(); await shot('presets-3-done')
      if (c) return { card: c }
      await press(T('event-edit-types'), 600); await shot('presets-4-again')
      return { card: null, typedAfter: await val('evtype-add-name'), presets: await P.evaluate(() => [...document.querySelectorAll('[data-testid^="evtype-name-"]')].map(e => e.value)) }
    })
    await step('oil-gear', async () => {
      await P.keyboard.press('Escape'); await sleep(500)
      if (await P.locator('.bidsheet').filter({ visible: true }).count()) { await P.keyboard.press('Escape'); await sleep(500) }
      await press(T('oil-tracker'), 900)
      await press('[data-oilpick]', 700)
      const boxes = await P.evaluate(() => [...document.querySelectorAll('[data-testid="oil-credit-panel"] input')].map(e => e.dataset.testid + ':' + e.type))
      const text = P.locator(`${T('oil-credit-panel')} input[type="text"], ${T('oil-credit-panel')} input:not([type])`)
      const n = await text.count(); for (let i = 0; i < n; i++) if (await text.nth(i).isEditable()) await text.nth(i).fill(i ? 'Saber' : 'Sports Day')
      await sleep(200); await shot('oil-1-typed')
      await press(T('oil-settings'), 800); const c = await card(); await shot('oil-2-gear')
      return { boxes, card: c, inSettings: await P.locator(T('oil-settings-done')).count() }
    })
  } finally { await b.close() }
}
writeFileSync(OUT + 'report.json', JSON.stringify(report, null, 1))
await finishWalk(0)
