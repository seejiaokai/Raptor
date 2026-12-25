// v1 — a day with warnings signed and published, then one of its warnings hidden: the change whose place is a line of the warning list
import { open, saber, nav, say, SCR } from './lib.mjs'
const { browser, context, page } = await open({ state: SCR + '/state4.json' }); page.setDefaultTimeout(4000)
try {
  await saber(page); await nav(page, 'editsched')
  for (const di of [3, 1, 2]) {
    await page.locator(`#eWeek [data-sbday="${di}"]`).first().click(); await page.waitForSelector('#sbBoard'); await page.waitForTimeout(300)
    const count = await page.locator('#schedBoard .sb-sign, #sbSign').first().innerText().catch(() => ''); say('day', di, 'sign-off reads', count.split('\n').join(' | ').slice(0, 160))
    for (const k of ['cur', 'sked', 'plan', 'appr']) { const s = page.locator(`#schedBoard [data-sign="${k}"]`); const v = await s.evaluate(e => [...e.options].find(o => o.value)?.value); await s.selectOption(v).catch(() => {}); await page.waitForTimeout(150); const later = page.getByText('Later', { exact: true }); if (await later.count()) await later.first().click() }
    say('note', await page.evaluate(() => document.getElementById('toastEl')?.innerText)); const pub = page.locator(`#schedBoard [data-beak="${di}"]`); await pub.click({ timeout: 2500 }).catch(e => say('publish not pressed', String(e).slice(0, 90))); await page.waitForTimeout(500)
    const chip = await page.locator('#schedBoard .verchip').first().innerText().catch(() => 'none'); say('chip', chip); await page.screenshot({ path: SCR + `/pub${di}.png` })
    if (/ORIG/.test(chip)) { const x = page.locator('#schedBoard .sb-warn .witem-mute, #schedBoard .sb-warn button[data-wkey], #schedBoard .wln button'); say('hide buttons', await x.count()); await x.nth(Math.min(3, await x.count() - 1)).click(); await page.waitForTimeout(400); await page.click('#sbDone'); await page.waitForTimeout(1500); await context.storageState({ path: SCR + '/state5.json' }); say('saved, day', di); break }
    await page.click('#sbDone'); await page.waitForTimeout(200)
  }
} catch (e) { say('STOPPED', String(e).slice(0, 300)); await page.screenshot({ path: SCR + '/stopf.png' }) } finally { await browser.close() }
