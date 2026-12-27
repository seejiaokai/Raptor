// The slim bar over the Move bar (LW-SLIMBAR-HIDES-MOVE): today on the real app, then the proposal by ONE style rule laid on the live page.
import { createRequire } from 'node:module'
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
const root = process.cwd().replace(/\\/g, '/')
const require = createRequire(root + '/package.json')
const { chromium, webkit, devices } = require('@playwright/test')
const { walkPreview, launchWalk, walkAddress, finishWalk } = await import(pathToFileURL(root + '/scripts/handpass/walk-late.mjs').href)
const OUT = 'D:/raptor-work/603/slim/img/'
mkdirSync(OUT, { recursive: true })
const CH = process.env.CHROMIUM_PATH || '/opt/pw-browsers/chromium'
const preview = walkPreview()
const T = id => `[data-testid="${id}"]`, sleep = ms => new Promise(r => setTimeout(r, ms))
/* the proposal: the Move bar stands 8 above the slim bar, as every other window of the war does (approvals.css, "while the slim bar is up") */
const RULE = `@media (min-width: 1100px) { #page-leavewar:has([data-testid="appr-slim"]:not(.ph)) .mv-banner { width: calc(50% - 232px) !important; } }
@media (max-width: 1099.98px) { #page-leavewar:has([data-testid="appr-slim"]:not(.ph)) .mv-banner { bottom: 74px !important; } }
#page-leavewar:has([data-testid="appr-slim"].ph) .mv-banner { bottom: calc(64px + env(safe-area-inset-bottom, 0px)) !important; }`
const report = []
async function run(kind, proposal) {
  const phone = kind === 'phone'
  const b = await launchWalk(preview, phone ? webkit : chromium, phone ? { headless: true } : { headless: true, ...(existsSync(CH) ? { executablePath: CH } : {}) })
  try {
  const ctx = await b.newContext(phone ? { ...devices['iPhone 13'], viewport: { width: 402, height: 874 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true } : { viewport: { width: 1536, height: 733 }, deviceScaleFactor: 2 })
  const P = await ctx.newPage(), errs = []
  P.on('pageerror', e => errs.push(String(e).slice(0, 200)))
  P.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 200)) })
  const press = async (l, wait = 500) => { if (phone) await l.tap({ timeout: 20000 }); else await l.click({ timeout: 20000 }); await sleep(wait) }
  const name = `${kind}-${proposal ? 'side' : 'today'}`, out = { name }
  await P.goto(walkAddress(b))
  await P.waitForSelector('#luser')
  await P.evaluate(() => window.lwSetMemberToday('2026-01-05'))
  await P.fill('#luser', 'ad'); await P.fill('#lpass', 'a'); await P.click('#loginForm button[type=submit]')
  await P.waitForSelector('#vWeek .day', { state: 'attached', timeout: 30000 })
  await P.evaluate(() => { window.lwSetMemberToday('2026-01-05'); window.go('leavewar') })
  await P.waitForSelector('[data-testid^="row-"]', { state: 'attached', timeout: 30000 }); await sleep(900)
  out.placed = await P.evaluate(() => { window.raptorMe('rocky'); const r = window.lwSetCell('rocky', '2026-02-20', 'LL'); window.raptorMe('stiff'); return r })
  if (proposal) await P.addStyleTag({ content: RULE })
  await press(P.locator(T('lw-tab-approvals')).first(), 900)
  const line = P.locator(`${T('approvals-page')} ${T('appr-line-rocky')}`).filter({ hasText: '20 Feb' }).first()
  await line.scrollIntoViewIfNeeded()
  await press(line.locator(T('appr-dates')).first(), 1500)
  await press(P.locator(T('cell-rocky-2026-02-20')).first(), 1000)
  await press(P.locator('.bidsheet button', { hasText: 'Move' }).filter({ visible: true }).first(), 900)
  await P.screenshot({ path: `${OUT}${name}-1-moving.png` })
  const to = phone ? '2026-03-05' : '2026-02-24'
  if (phone) { await press(P.locator(T('cell-rocky-' + to)).first(), 900); await P.screenshot({ path: `${OUT}${name}-2-picked.png` }) }
  else await P.mouse.move(1530, 300)
  out.boxes = await P.evaluate(() => {
    const box = e => { if (!e) return null; const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(Math.round) }
    const hit = s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(), h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return e.contains(h) }
    return { move: box(document.querySelector('.mv-banner')), slim: box(document.querySelector('.appr-slim')), msg: document.querySelector('.mv-msg')?.textContent, confirmReachable: hit('[data-testid="move-confirm"]'), cancelReachable: hit('[data-testid="move-cancel"]'), backReachable: hit('.appr-slim .appr-back') }
  })
  let l = phone ? P.locator(T('move-confirm')) : proposal ? P.locator(T('cell-rocky-' + to)).first() : P.locator(T('move-cancel'))
  out.press = await press(l, 900).then(() => 'went', e => 'REFUSED: ' + String(e).split('\n').find(x => /intercepts|Timeout/.test(x))?.trim().slice(0, 140))
  out.after = await P.evaluate(t => ({ bar: !!document.querySelector('.mv-banner'), there: !!document.querySelector(`[data-testid="cell-rocky-${t}"] .c`), old: !!document.querySelector('[data-testid="cell-rocky-2026-02-20"] .c'), slim: !!document.querySelector('.appr-slim') }), to)
  await P.screenshot({ path: `${OUT}${name}-3-after.png` })
  out.errs = errs
  report.push(out); console.log(JSON.stringify(out))
  } finally { await b.close() }
}
let code = 0
for (const [k, p] of [['desktop', true]]) {
  try { await run(k, p) } catch (e) { code = 1; console.log('FAILED', k, p, String(e).slice(0, 500)) }
}
writeFileSync(OUT + 'report2.json', JSON.stringify(report, null, 1))
await finishWalk(code)
