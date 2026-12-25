// v1 — each find once more from a fresh browser, as the first press made; WB_BASE and WB_STATE name the build. args: case  name
import { open, saber, nav, pic, say, SCR, BASE } from './lib.mjs'
const [what = 'intime', name = 'new'] = process.argv.slice(2), state = SCR + '/' + (process.env.WB_STATE || 'state4') + '.json'
const phone = what.startsWith('phone'), wide = what.endsWith('1536')
const { browser, context, page } = await open({ state, phone, w: wide ? 1536 : 1229, h: wide ? 730 : 800, scale: 2 }); page.setDefaultTimeout(6000)
const go = l => phone ? l.tap() : l.click()
const at = () => page.evaluate(() => { const e = window.__lit; if (!e) return 'nothing lit'; const q = e.getBoundingClientRect(), c = document.querySelector('.chgwin').getBoundingClientRect(), t = document.querySelector('#schedBoard:not([hidden]) .sb-top'), bar = (t || document.querySelector('.topbar')).getBoundingClientRect().bottom
  const sc = []; for (let p = e.parentElement; p; p = p.parentElement) if (p.scrollHeight > p.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(p).overflowY)) sc.push((p.id || p.className).slice(0, 14) + ' ' + Math.round(p.scrollTop) + ' of ' + (p.scrollHeight - p.clientHeight))
  return { box: [q.left, q.top, q.width, q.height].map(v => Math.round(v * 10) / 10), barFoot: Math.round(bar * 10) / 10, screen: innerHeight, window: [c.left, c.top, c.width, c.height].map(Math.round), scrollers: sc } })
const press = async (w, day) => {
  const s = page.locator('.chgwin.bar .cw-barbtn'); if (await s.count()) { await go(s); await page.waitForTimeout(250) }
  await go(page.locator('.chgwin .cw-day', { hasText: day })); await page.waitForTimeout(150); const l = page.locator('.chgwin button.cw-l', { hasText: w }).first(); await l.scrollIntoViewIfNeeded(); await page.evaluate(() => { window.__lit = null }); await go(l); await page.waitForFunction(() => window.__lit); await page.waitForTimeout(900)
}
const start = async di => {
  await saber(page); await nav(page, 'editsched'); say(name, BASE, what)
  await go(page.locator(`#eWeek [data-sbday="${di}"]`).first()); await page.waitForSelector('#sbBoard'); await page.waitForTimeout(400); await go(page.locator('#sbHist')); await go(page.locator('.chgwin .win-tab', { hasText: 'All changes' })); const ev = page.locator('.chgwin .cw-view button', { hasText: 'Everything' }); if (await ev.count()) await go(ev); await page.waitForTimeout(150)
  await page.evaluate(() => document.addEventListener('animationstart', e => { if (e.animationName === 'chgflash') window.__lit = e.target }, true))
}
try {
  if (what.startsWith('intime')) { await start(2); await press('IN TIME 05:55', 'Wed'); await page.screenshot({ path: pic(`10-${name}-${what}`) }); say('In-time, Wednesday', await at()); await page.screenshot({ path: pic(`10-${name}-${what}-close`), clip: { x: 0, y: 86, width: 900, height: 80 } }) }
  if (what.startsWith('foot')) { await start(2); await press('Nomad', 'Wed'); await page.screenshot({ path: pic(`10-${name}-${what}`) }); say('Nomad OD, the last rows', await at()) }
  if (what === 'phonelast' || what === 'phonesmall') {
    await start(2)
    if (what === 'phonesmall') { await go(page.locator('.chgwin .win-hide')); await page.locator('#schedBoard [title^="Sort all"]').first().tap(); await page.waitForTimeout(250); await page.getByText('Desktop layout').first().tap(); await page.waitForTimeout(3300)
      const cdp = await context.newCDPSession(page), T = (type, p) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: p }), P = d => [{ x: 200 - d / 2, y: 500, id: 1 }, { x: 200 + d / 2, y: 500, id: 2 }]; await T('touchStart', P(260)); for (let i = 1; i <= 10; i++) { await T('touchMove', P(260 - 20 * i)); await page.waitForTimeout(16) } await page.waitForTimeout(120); await T('touchEnd', []); await page.waitForTimeout(500) }
    await press('Nomad', 'Wed'); await page.screenshot({ path: pic(`10-${name}-${what}`) }); say('Nomad OD', await at()); await press('Gambit', 'Wed'); await page.screenshot({ path: pic(`10-${name}-${what}-gambit`) }); say('Gambit OIL, the last row', await at())
  }
  if (what === 'note') { await start(6); await press('Dash taken off', 'Sun'); await press('Gambit', 'Wed'); await page.screenshot({ path: pic(`10-${name}-${what}`) }); say('Gambit OIL, a note still showing', await at(), await page.evaluate(() => { const t = document.getElementById('toastEl'), q = t?.getBoundingClientRect(); return q && [t.innerText, t.style.opacity, Math.round(q.left), Math.round(q.top), Math.round(q.width), Math.round(q.height)] })) }
} catch (e) { say('STOPPED', String(e).slice(0, 300)) } finally { await browser.close() }
