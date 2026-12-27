// D4621, D4622 AS BUILT: the same presses as the drawings', no style laid on. Pictures and measures.
import { createRequire } from 'node:module'
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
const root = process.cwd().split('\\').join('/')
const { chromium, webkit, devices } = createRequire(root + '/package.json')('@playwright/test')
const { walkPreview, launchWalk, walkAddress, finishWalk } = await import(pathToFileURL(root + '/scripts/handpass/walk-late.mjs').href)
const OUT = 'D:/raptor-work/603/built/img/'
mkdirSync(OUT, { recursive: true })
const CH = process.env.CHROMIUM_PATH || '/opt/pw-browsers/chromium'
const preview = walkPreview(), T = id => `[data-testid="${id}"]`, sleep = ms => new Promise(r => setTimeout(r, ms))
let code = 0
const report = []
await Promise.all(['desktop', 'phone'].map(async kind => {
  const phone = kind === 'phone'
  const b = await launchWalk(preview, phone ? webkit : chromium, { headless: true, ...(!phone && existsSync(CH) ? { executablePath: CH } : {}) })
  try {
    const ctx = await b.newContext(phone ? { ...devices['iPhone 13'], viewport: { width: 402, height: 874 }, deviceScaleFactor: 2 } : { viewport: { width: 1536, height: 733 }, deviceScaleFactor: 1 })
    const P = await ctx.newPage(), errs = []
    P.on('pageerror', e => errs.push(String(e).slice(0, 200)))
    P.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 200)) })
    const on = async (l, w = 500) => { if (phone) await l.tap({ timeout: 15000 }); else await l.click({ timeout: 15000 }); await sleep(w) }
    const press = (s, w) => on(P.locator(s).filter({ visible: true }).first(), w)
    const shot = n => P.screenshot({ path: `${OUT}${kind}-${n}.png` })
    const box = sel => P.evaluate(q => { const e = [...document.querySelectorAll(q)].find(x => x.getBoundingClientRect().width > 0); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(Math.round) }, sel)
    const step = async (name, fn) => { const r = { kind, name }; try { Object.assign(r, await fn()) } catch (e) { code = 1; r.failed = String(e).slice(0, 300); await shot('fail-' + name) } r.errs = errs.splice(0); report.push(r); console.log(JSON.stringify(r)) }
    await P.goto(walkAddress(b)); await P.waitForSelector('#luser')
    await P.evaluate(() => window.lwSetMemberToday('2026-01-05'))
    await P.fill('#luser', 'ad'); await P.fill('#lpass', 'a'); await P.click('#loginForm button[type=submit]')
    await P.waitForSelector('#vWeek .day', { state: 'attached', timeout: 30000 })
    await P.evaluate(() => { window.lwSetMemberToday('2026-01-05'); window.go('leavewar') })
    await P.waitForSelector('[data-testid^="row-"]', { state: 'attached', timeout: 30000 }); await sleep(900)
    await step('done-adds', async () => {
      await press(T('event-1-2026-01-07'), 700); await press(T('event-edit-types'), 600)
      await P.locator(T('evtype-add-name')).fill('Sports Day'); await P.locator(T('evtype-add-short')).fill('SPD'); await press(T('evtype-add-kind-free'), 250)
      const r = { reset: await box(T('types-reset')), done: await box(T('types-done')) }
      await shot('1-typed')
      await press(T('types-done'), 500)
      r.chip = await P.evaluate(q => { const e = document.querySelector(q); return e && [e.innerText, getComputedStyle(e).boxShadow] }, T('event-quick-4'))
      await shot('2-added'); return r
    })
    await step('refused', async () => {
      await press(T('event-edit-types'), 600); await P.locator(T('evtype-add-name')).fill('Sports Day'); await press(T('types-done'), 500)
      const r = { still: !!(await box(T('event-types-sheet'))), says: await P.evaluate(q => document.querySelector(q)?.innerText ?? null, T('event-problem')) }
      await shot('3-refused')
      await P.locator(T('evtype-add-name')).fill(''); await P.locator(T('evtype-add-short')).fill('AB'); await press(T('types-done'), 500)
      r.closed = !(await box(T('event-types-sheet'))); r.presets = await P.evaluate(q => document.querySelector(q)?.innerText, T('event-quickpicks'))
      await press(T('event-cancel'), 700); return r
    })
    await step('move', async () => {
      const placed = await P.evaluate(() => { window.raptorMe('rocky'); const r = window.lwSetCell('rocky', '2026-02-20', 'LL'); window.raptorMe('stiff'); return r })
      await press(T('lw-tab-approvals'), 900)
      const line = P.locator(`${T('approvals-page')} ${T('appr-line-rocky')}`).filter({ hasText: '20 Feb' }).first()
      await line.scrollIntoViewIfNeeded(); await on(line.locator(T('appr-dates')).first(), 1500)
      await press(T('cell-rocky-2026-02-20'), 1000)
      await on(P.locator('.bidsheet button', { hasText: 'Move' }).filter({ visible: true }).first(), 900)
      const to = phone ? '2026-03-05' : '2026-02-24'
      if (phone) await press(T('cell-rocky-' + to), 900); else await P.mouse.move(1530, 300)
      const r = { placed, move: await box('.mv-banner'), slim: await box('.appr-slim') }
      await shot('4-moving')
      if (phone) await press(T('move-confirm'), 700); else await press(T('cell-rocky-' + to), 700)
      r.after = await P.evaluate(t => ({ bar: !!document.querySelector('.mv-banner'), there: !!document.querySelector(`[data-testid="cell-rocky-${t}"] .c`), old: !!document.querySelector('[data-testid="cell-rocky-2026-02-20"] .c'), slim: !!document.querySelector('.appr-slim'), note: document.querySelector('.mn-foot')?.innerText ?? null }), to)
      r.noteBox = await box('.mn-foot')
      await shot('5-moved'); return r
    })
  } catch (e) { code = 1; console.log('FAILED', kind, String(e).slice(0, 400)) } finally { await b.close() }
}))
writeFileSync(OUT + 'report.json', JSON.stringify(report, null, 1))
await finishWalk(code)
