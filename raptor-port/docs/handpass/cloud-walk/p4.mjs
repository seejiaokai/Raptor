// ✓ Done from a week scrolled further down, nothing pinched, both layouts, both builds: does the week keep its place?
import { open, done, pic, say, sleep, nav, NEW, OLD } from './lib.mjs'
for (const [name, base] of [['new', NEW], ['main', OLD]]) for (const [w, h, phone] of [[402, 874, true], [1536, 864, false]]) for (const wide of phone ? [false, true] : [false]) {
  const o = await open({ base, w, h, phone }), { page } = o; await nav(o, 'editsched'); await sleep(900)
  /* by its own button, wherever it stands: the page is left scrolled as a person left it */
  await page.evaluate(() => scrollTo(0, 60)); await sleep(500); const y0 = await page.evaluate(() => Math.round(scrollY)); const btn = page.locator('#eWeek [data-sbday]').filter({ visible: true }).first(); await btn.click(); await sleep(800); const yb = await page.evaluate(() => Math.round(scrollY))
  if (wide) { await page.locator('#sbMore').tap(); await page.locator('#sbMoreWide').tap(); await sleep(500) }
  await page.locator('#sbDone').click(); await sleep(1000); say(`P4 ${name} ${w}${wide ? ' desktop layout' : ''}: week at ${y0}, with the board up ${yb}, after ✓ Done ${await page.evaluate(() => Math.round(scrollY))}`); await o.ctx.close()
}
await done()
