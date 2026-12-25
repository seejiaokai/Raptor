// v1 — two warnings hidden (Wednesday's own list, and Friday after publishing), and changes made on Friday once it is out
import { open, saber, nav, say, SCR } from './lib.mjs'
const { browser, context, page } = await open({ state: SCR + '/state3.json' }); page.setDefaultTimeout(4000)
const step = async (n, f) => { try { say(n, '→', await f()) } catch (e) { say(n, 'NOT DONE', String(e).slice(0, 200)) } }
const sel = k => `#eWeek .day:not(.peek) :is([data-bfld="${k}"],[data-txt="${k}"])`
const type = (k, w) => step(k, async () => { const l = page.locator(sel(k)).first(); await l.scrollIntoViewIfNeeded(); await l.click(); await page.keyboard.press('Control+a'); await page.keyboard.type(w); await page.keyboard.press('Tab'); await page.waitForTimeout(80); return page.locator(sel(k)).first().innerText() })
try {
  await saber(page); await nav(page, 'editsched')
  for (const di of [2, 4]) await step('warning hidden ' + di, async () => {
    const d = page.locator(`#eWeek .day[data-day="${di}"]:not(.peek)`), f = d.locator(`[data-dwtoggle], .dwbar, .dw-head, .dwtog`).first()
    if (!await d.locator('.witem').count()) { if (await f.count()) await f.click(); else await d.getByText(/issues?\b/).first().click() }
    await page.waitForTimeout(250); await d.locator('.witem-mute').first().click(); await page.waitForTimeout(200); return d.locator('.witem.hid').first().innerText()
  })
  await type('dn:4.0', 'NOTE AFTER ORIG'); await type('dr:4.0.0.rmks', 'DESK AFTER ORIG'); await type('fr:4.0.0.0', 'JET AFTER ORIG'); await type('ap:4.0.rmks', 'PROG AFTER ORIG')
  say('Friday reads', await page.locator('#eWeek .day[data-day="4"]:not(.peek) .day-head').innerText().then(t => t.split('\n').join(' | ')))
  await page.waitForTimeout(1500); await context.storageState({ path: SCR + '/state4.json' }); say('errors', page.errs)
} finally { await browser.close() }
