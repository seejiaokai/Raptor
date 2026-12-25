// v2 — continues the saved world: men on Mon-Thu's programme, a man taken off a duty desk, a warning hidden, Friday signed and published with a change waiting after it
import { open, saber, nav, say, SCR } from './lib.mjs'
const { browser, context, page } = await open({ state: SCR + '/state.json' }); page.setDefaultTimeout(5000)
const step = async (n, f) => { try { say(n, '→', await f()) } catch (e) { say(n, 'NOT DONE', String(e).slice(0, 260)); await page.screenshot({ path: SCR + '/more-' + n.replace(/\W/g, '') + '.png' }) } }
const puck = m => page.locator('.rpuck:visible', { hasText: new RegExp('^\\s*' + m, 'i') }).first()
try {
  await saber(page); await nav(page, 'editsched')
  for (const [di, m] of [[0, 'Comet'], [1, 'Vandal'], [2, 'Forge'], [3, 'Saint']]) await step('man ' + di, async () => {
    const a = page.locator(`#eWeek [data-fill="a:${di}.0.+"]`).first(); await a.scrollIntoViewIfNeeded(); await a.click(); await page.waitForTimeout(200); await puck(m).click(); await page.waitForTimeout(200); await page.keyboard.press('Escape')
    return page.evaluate(d => document.querySelector(`#eWeek [data-slot="a:${d}.0.0"], #eWeek [data-slot^="a:${d}.0"]`)?.innerText, di)
  })
  for (const di of [1, 6]) await step('taken off a desk ' + di, async () => {
    await page.locator(`#eWeek [data-sbday="${di}"]`).first().click(); await page.waitForSelector('#sbBoard')
    const s = page.locator(`#sbBoard [data-slot="d:${di}.0.0"] .puck, #sbBoard [data-slot="d:${di}.0.0"]`).first(); await s.scrollIntoViewIfNeeded(); await s.click({ button: 'right' }); await page.waitForTimeout(250)
    const t = await page.locator(`#sbBoard [data-slot="d:${di}.0.0"]`).first().innerText().catch(() => 'gone'); await page.click('#sbDone'); await page.waitForTimeout(200); return t
  })
  await step('a warning hidden on Wednesday', async () => {
    const d = page.locator('#eWeek .day[data-day="2"]:not(.peek)'); await d.scrollIntoViewIfNeeded(); await d.locator('.dwarn, .issues, [data-dwopen], .wbar').first().click(); await page.waitForTimeout(200)
    const x = d.locator('.witem button').first(); await x.click(); await page.waitForTimeout(200); return d.locator('.witem').first().innerText()
  })
  await step('Friday published', async () => {
    await page.locator('#eWeek [data-sbday="4"]').first().click(); await page.waitForSelector('#sbBoard')
    // every empty time typed first
    const holes = await page.evaluate(() => [...document.querySelectorAll('#sbBoard .tmiss, #sbBoard .notime, #sbBoard [class*="miss"]')].length)
    for (const k of ['cur', 'sked', 'plan', 'appr']) { const s = page.locator(`#schedBoard [data-sign="${k}"]`); const v = await s.evaluate(e => [...e.options].find(o => o.value)?.value); await s.selectOption(v); await page.waitForTimeout(150) }
    const said = await page.evaluate(() => document.getElementById('toastEl')?.innerText)
    await page.locator('#schedBoard [data-beak="4"]').click(); await page.waitForTimeout(400)
    const now = await page.locator('#schedBoard .verchip').first().innerText().catch(() => 'no chip'); await page.screenshot({ path: SCR + '/friday.png' }); return holes + ' empty; said ' + said + '; chip ' + now
  })
  if (await page.locator('#sbDone:visible').count()) await page.click('#sbDone')
  await page.waitForTimeout(1500); await context.storageState({ path: SCR + '/state3.json' }); say('errors', page.errs)
} finally { await browser.close() }
