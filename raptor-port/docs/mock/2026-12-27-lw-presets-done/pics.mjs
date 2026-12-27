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
    const half = async () => { await P.locator(T('evtype-add-name')).fill('Sports Day'); await P.locator(T('evtype-add-short')).fill('SPD'); await press(T('evtype-add-kind-free'), 250) }
    const openPresets = async () => {
      await press(T('event-1-2026-01-07'), 700); await press(T('event-edit-types'), 600)
    }
    const box = sel => P.evaluate(q => { const e = [...document.querySelectorAll(q)].find(x => x.getBoundingClientRect().width > 0); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(Math.round) }, sel)
    const ring = () => P.addStyleTag({ content: '[data-testid="event-quick-4"] { box-shadow: 0 0 0 2px #1E86FF !important; }' })
    const mustBe = async (sel, text) => { const t = await P.evaluate(q => document.querySelector(q)?.innerText ?? '', sel); return t.includes(text) }
    await step('today', async () => {
      await openPresets(); await half(); await P.mouse.move(5, 5); await sleep(200)
      const r = { panel1: await box('.bidsheet'), add: await box(T('evtype-add')), done: await box(T('types-done')), reset: await box(T('types-reset')) }
      await shot('q-typed')
      await P.evaluate(i => { const e = document.querySelector(i), b = e.getBoundingClientRect(); e.classList.add('plain'); e.style.boxSizing = 'border-box'; e.style.width = b.width + 'px'; e.style.height = b.height + 'px' }, T('types-reset')); await sleep(200); await shot('q-reset-new')
      await P.evaluate(i => { const e = document.querySelector(i); e.classList.remove('plain'); e.style.cssText = '' }, T('types-reset'))
      await press(T('types-back'), 700)
      r.cardWas = await box('.askcard')
      const d = r.done
      await P.evaluate(([l, t]) => { const c = document.querySelector('.askcard'); const g = c.querySelector('.askcard-btns'); g.style.justifyContent = 'stretch'; for (const x of g.children) x.style.flex = '1 1 0'; c.classList.remove('ac-below'); c.classList.add('ac-above'); const b = c.getBoundingClientRect(); const q = document.querySelector('[data-testid="types-done"]').getBoundingClientRect(); c.style.setProperty('--ac-px', (q.left + q.width / 2 - Math.min(l, innerWidth - 12 - b.width)) + 'px'); c.style.translate = `${Math.round(Math.min(l, innerWidth - 12 - b.width) - b.left)}px ${Math.round(t - b.top)}px` }, [d[0], d[1] - (r.cardWas[3] - r.cardWas[1]) - 8])
      await sleep(300); r.card = await box('.askcard'); await shot('q-b')
      await P.evaluate(() => { document.querySelector('.askcard').style.translate = '' })
      await press('.askcard button:has-text("Keep editing")', 500)
      await press(T('types-done'), 700)
      r.panel2 = await box('.bidsheet'); r.quick = await box(T('event-quickpicks')); r.todayHas = await mustBe(T('event-quickpicks'), 'Sports Day'); await shot('q-today')
      return r
    })
    await step('a', async () => {
      await press(T('event-edit-types'), 600); await half()
      await press(T('evtype-add-btn'), 400); await press(T('types-done'), 700); await ring(); await sleep(200)
      const r = { panel: await box('.bidsheet'), quick: await box(T('event-quickpicks')), it: await box(T('event-quick-4')), has: await mustBe(T('event-quickpicks'), 'Sports Day') }
      await shot('q-a'); return r
    })
    await step('refused', async () => {
      await press(T('event-edit-types'), 600); await P.locator(T('evtype-add-name')).fill('Sports Day'); await press(T('evtype-add-btn'), 500)
      const r = { says: await P.evaluate(q => document.querySelector(q)?.innerText ?? null, T('event-problem')) }
      await P.locator(T('evtype-add-name')).fill(''); await P.locator(T('evtype-add-short')).fill('AB'); await press(T('evtype-add-btn'), 500)
      r.noName = await P.evaluate(q => document.querySelector(q)?.innerText ?? null, T('event-problem')); return r
    })
  } finally { await b.close() }
}
writeFileSync(OUT + 'report4.json', JSON.stringify(report, null, 1))
await finishWalk(0)
