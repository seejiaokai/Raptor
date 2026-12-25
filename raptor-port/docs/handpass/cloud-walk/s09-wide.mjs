// v2 — the find of step 8, from a fresh browser: a phone, the Board in Desktop layout, a remark's change pressed. WB_BASE and WB_STATE name the build and its world. args: engine  name
import { open, saber, nav, pic, say, SCR, BASE } from './lib.mjs'
const [engine = 'chrome', name = 'new'] = process.argv.slice(2)
const { browser, page } = await open({ phone: true, engine, state: SCR + '/' + (process.env.WB_STATE || 'state4') + '.json' }); page.setDefaultTimeout(6000)
try {
  await saber(page); await nav(page, 'editsched'); say(name, BASE, engine)
  await page.locator('#eWeek [data-sbday="2"]').first().tap(); await page.waitForSelector('#sbBoard'); await page.waitForTimeout(300)
  await page.locator('#schedBoard [title^="Sort all"]').first().tap(); await page.waitForTimeout(250); await page.getByText('Desktop layout').first().tap(); await page.waitForTimeout(3500)
  await page.locator('#sbHist').tap(); await page.waitForSelector('.chgwin:not([hidden])'); await page.locator('.chgwin .win-tab', { hasText: 'All changes' }).tap(); await page.waitForTimeout(200)
  await page.evaluate(() => document.addEventListener('animationstart', e => { if (e.animationName === 'chgflash') window.__lit = e.target }, true))
  for (const [i, w] of [['a', 'LEAD REMARK'], ['b', 'KEYS WITH OPS'], ['c', 'GROUND NAME'], ['d', 'LAST JET REMARK'], ['e', 'KITE'], ['f', 'DESK NINE']]) {
    const s = page.locator('.chgwin.bar .cw-barbtn'); if (await s.count()) { await s.tap(); await page.waitForTimeout(250) }
    const l = page.locator('.chgwin button.cw-l', { hasText: w }).first(); await l.scrollIntoViewIfNeeded(); await page.evaluate(() => { window.__lit = null }); await l.tap(); await page.waitForTimeout(250); if ('ad'.includes(i)) await page.screenshot({ path: pic(`09-${name}-${engine}-${i}-at-once`) }); await page.waitForTimeout(900)
    say(w, await page.evaluate(() => { const e = window.__lit, q = e?.getBoundingClientRect(); const sc = []; for (let p = e?.parentElement; p; p = p.parentElement) if (p.scrollWidth > p.clientWidth + 1 && /auto|scroll/.test(getComputedStyle(p).overflowX)) sc.push((p.id || p.className).slice(0, 18) + ' ' + Math.round(p.scrollLeft) + ' of ' + (p.scrollWidth - p.clientWidth)); return q ? { box: [q.left, q.top, q.width, q.height].map(Math.round), insight: q.left >= 0 && q.right <= innerWidth && q.top > 60 && q.bottom < 813, sideways: sc } : document.getElementById('toastEl')?.innerText }))
  }
} catch (e) { say('STOPPED', String(e).slice(0, 300)) } finally { await browser.close() }
