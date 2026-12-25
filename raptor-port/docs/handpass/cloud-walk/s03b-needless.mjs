// v1 — a lead: with the window at the top, Monday's note stood in sight below the window and the page moved it behind. Pressed again from the same place, slowly, frame by frame.
import { open, saber, nav, pic, say, SCR } from './lib.mjs'
import { openList, lines, press } from './land.mjs'
const [on = 'editsched', live = ''] = process.argv.slice(2)
const { browser, page } = await open({ state: SCR + '/state4.json' }); page.setDefaultTimeout(6000)
try {
  await saber(page); await nav(page, on); await openList(page, on)
  const b = await page.locator('.chgwin').boundingBox(); await page.mouse.move(b.x + 60, b.y + 15); await page.mouse.down(); await page.mouse.move(480, 17, { steps: 6 }); await page.mouse.up(); await page.waitForTimeout(200)
  say('window', await page.locator('.chgwin').boundingBox())
  const all = await lines(page), mon = all.filter(l => l.day === 'Mon')
  for (const l of mon.slice(-6)) { const r = await press(page, l.i); say(l.i, l.words.slice(0, 60), JSON.stringify(r)); await page.waitForTimeout(1900) }
  // Monday's note, put in plain sight below the window by the page's own wheel, then pressed
  const note = mon.at(-1)
  for (const wheel of [-600, 40, 40, 40]) {
    await page.mouse.move(200, 400); await page.mouse.wheel(0, wheel); await page.waitForTimeout(500)
    await page.screenshot({ path: pic(`03b-${on}-before${wheel}`) })
    const r = await press(page, note.i); await page.screenshot({ path: pic(`03b-${on}-after${wheel}`) }); say('after a wheel of', wheel, JSON.stringify(r)); await page.waitForTimeout(1900)
  }
} finally { await browser.close() }
