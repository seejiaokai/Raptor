/* Round 3's sentences — walker B, W17's SANS clause on its own (the logic script's SANS step could not reach July on the
   SANS calendar — its month arrows are not #icPrev): Saber files SANS availability for Marlin (a SANS man planned on RU ACM
   14:40–16:05 on Tue 14 Jul with none filed); Tuesday's warning lines for Marlin before and after. */
import { open, signIn, go, pic, freshOut, closeAll, check, nw, record, summary, sleep } from './r3w-b-lib.mjs'
import * as F from './r3w-b-fix.mjs'
console.log('r3w-b-sans v1')
freshOut()
const TUE = '2026-07-14'
const { browser, page: p, errors } = await open()
async function warns(tag) {
  await closeAll(p); await go(p, 'editsched')
  await p.evaluate(() => { const d = document.querySelector('#eWeek .day[data-day="1"]'); const t = d && d.querySelector('[data-daywarn="1"]'); if (t && !d.querySelector('[data-dwbox="1"]')?.classList.contains('open')) t.click() })
  await sleep(400)
  const lines = await p.evaluate(() => [...document.querySelectorAll('#eWeek .day[data-day="1"] .witem[data-wix]')].filter(e => e.offsetWidth > 0).map(e => e.innerText.replace(/\s+/g, ' ').replace(/ ✕$/, '').trim()))
  return { lines, shot: await pic(p, tag, p.locator('#eWeek .day[data-day="1"] [data-dwbox="1"]'), 12) }
}
try {
  await signIn(p, 'ad')
  const w0 = await warns('W17-sans-0-before')
  await F.toInputsCal(p); await p.locator('#inSansMode').click(); await sleep(700)
  const heading = () => p.evaluate(() => { const h = [...document.querySelectorAll('h1,h2,h3,button,span,div')].find(e => e.children.length <= 2 && /^(january|february|march|april|may|june|july|august|september|october|november|december)\s+20\d\d/i.test((e.textContent || '').trim()) && e.offsetWidth > 0); return h ? h.textContent.trim() : '' })
  const prev = p.locator('[data-testid="sc-prev"]:visible, #icPrev:visible, button[aria-label="Previous month"]:visible').first()
  for (let i = 0; i < 8; i++) { const t = (await heading()).toLowerCase(); console.log('SANS calendar on:', t); if (/july\s+2026/.test(t)) break; await prev.click(); await sleep(500) }
  const before = await F.iids(p)
  await p.locator(`[data-icday="${TUE}"]:visible`).first().click({ position: { x: 8, y: 8 } }); await sleep(600)
  const daySh = await pic(p, 'W17-sans-day')
  await p.locator('[data-testid="sd-add"]:visible').first().click(); await p.waitForSelector('[data-testid="win-inputedit"]', { state: 'visible', timeout: 5000 }); await sleep(300)
  if (await p.locator('#inpEditPerson').isVisible().catch(() => false)) await p.selectOption('#inpEditPerson', 'cards')
  if (!(await p.locator('#inpEditStart').isVisible().catch(() => false))) { const c = p.locator('[data-testid="win-inputedit"] button', { hasText: /^Custom$/ }); if (await c.count()) { await c.click(); await sleep(200) } }
  if (await p.locator('#inpEditStart').isVisible().catch(() => false)) { await p.fill('#inpEditStart', '13:00'); await p.fill('#inpEditEnd', '17:00') }
  const ws = await pic(p, 'W17-sans-window', p.locator('[data-testid="win-inputedit"]'), 10)
  const winTxt = await p.evaluate(() => (document.querySelector('[data-testid="win-inputedit"]')?.innerText || '').replace(/\s+/g, ' ').slice(0, 240))
  await p.locator('#inpEditSave').click(); await sleep(800)
  const made = (await F.iids(p)).filter(x => !before.includes(x))
  const r = made.length ? await p.evaluate(i => JSON.parse(JSON.stringify((window.INPUTS || []).find(x => x.iid === i))), made[0]) : null
  const still = await p.locator('[data-testid="win-inputedit"]').isVisible().catch(() => false)
  await closeAll(p)
  const w1 = await warns('W17-sans-1-filed')
  const m0 = w0.lines.filter(x => /Marlin/.test(x)), m1 = w1.lines.filter(x => /Marlin/.test(x))
  if (!r) nw('W17 SANS availability', `nothing filed (window still open ${still}); it read "${winTxt}"`, [daySh, ws])
  else check('W17 SANS availability never makes him busy', !m1.some(x => /^(Conflict|Overlap)/.test(x) && !m0.includes(x)),
    `SANS availability filed for Marlin (stored ${r.type} ${(r.people || []).map(x => x.p).join('+') || r.person} ${r.allday ? 'all day' : r.s / 60 + '-' + r.e / 60}); Marlin's lines before ${JSON.stringify(m0)} after ${JSON.stringify(m1)}`, [daySh, ws, w0.shot, w1.shot])
} catch (e) { nw('W17 SANS availability', String(e.message).slice(0, 300), [await pic(p, 'W17-sans-broke').catch(() => '')]) }
await browser.close()
summary(errors)
