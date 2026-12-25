// v1 — the Live Checks line: a warning hidden on published Thursday, its line pressed in "To go out" (and in All changes where it is there). args: page  phone|desk
import { open, saber, nav, pic, say, SCR } from './lib.mjs'
import { openList, rest, judge } from './land.mjs'
const [on = 'board', dev = 'desk'] = process.argv.slice(2), phone = dev === 'phone', name = `11b-${on}-${dev}`
const { browser, page } = await open({ state: SCR + '/state5.json', phone, engine: phone ? 'webkit' : 'chrome' }); page.setDefaultTimeout(6000)
const go = l => phone ? l.tap() : l.click(), box = () => page.locator('.chgwin').boundingBox()
const drag = async (x0, y0, x1, y1) => { await page.mouse.move(x0, y0); await page.mouse.down(); await page.mouse.move(x1, y1, { steps: 6 }); await page.mouse.up(); await page.waitForTimeout(200) }
try {
  await saber(page); await nav(page, on === 'viewsched' ? on : 'editsched'); await openList(page, on, 3)
  await go(page.locator('.chgwin .cw-day', { hasText: 'Thu' })); await page.waitForTimeout(150)
  say('All changes, Thursday, the newest:', await page.evaluate(() => [...document.querySelectorAll('.chgwin .cw-l')].slice(0, 4).map(e => e.tagName + ' ' + (e.dataset.cwkey || '-').slice(0, 24) + ' ' + e.innerText.replaceAll(String.fromCharCode(10), ' ').slice(0, 90))))
  await go(page.locator('.chgwin .win-tab', { hasText: 'To go out' })); await page.waitForTimeout(200); const line = page.locator('.chgwin button.pl-item').first(); say('To go out:', (await page.locator('.chgwin .pl-item').allInnerTexts()).map(t => t.split('\n').join(' ')))
  await page.evaluate(() => document.addEventListener('animationstart', e => { if (e.animationName === 'chgflash') window.__lit = e.target }, true))
  const press = async n => { const s = page.locator('.chgwin.bar .cw-barbtn'); if (await s.count()) { await go(s); await page.waitForTimeout(250) } await page.evaluate(() => { window.__lit = null; window.__was = [] }); const w = await box(); await go(line); const r = await rest(page), j = r.none ? {} : await judge(page); say(n, JSON.stringify({ t: r.text, box: r.box, over: r.over, seen: j.seen, best: j.best, hit: r.hit, none: r.none, note: r.note || undefined, windowStill: phone || JSON.stringify(w) === JSON.stringify(await box()) })); await page.screenshot({ path: pic(`${name}-${n.replace(/\W/g, '')}`) }); await page.waitForTimeout(1700) }
  await press('where it opens'); await press('again')
  if (!phone) { let b = await box(); await drag(b.x + b.width - 4, b.y + b.height - 4, b.x + b.width - 260, b.y + b.height - 400); await press('small'); b = await box(); await drag(b.x + 60, b.y + 15, 80, 300); await press('on the left'); b = await box(); await drag(b.x + b.width - 4, b.y + b.height - 4, 780, 780); await press('large on the left') }
  say('errors', page.errs.slice(0, 3))
} catch (e) { say('STOPPED', String(e).slice(0, 300)); await page.screenshot({ path: SCR + '/stop11b.png' }) } finally { await browser.close() }
