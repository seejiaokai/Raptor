/* walker C: can Tuesday and Monday be published from a fresh world through the week's controls? (desktop) */
import { openWorld, go, picDir, readAir, readWorld, press } from './tf-walk-c-lib.mjs'
import { airBtn, setTraffic, closeAir, signAndPublish } from './tf-walk-c-fix.mjs'
console.log('tf-walk-c-probe1 v1')
const dir = picDir('probe1-D')
const w = await openWorld('D', 'a'); const { page } = w
await go(page, 'editsched')
for (const di of [1, 0]) {
  await press(page, await airBtn(page, di, 0), 'D')
  console.log('opened', JSON.stringify(await readAir(page)))
  console.log('typed', JSON.stringify(await setTraffic(page, 'D', ['ORIG ONE', 'ORIG ONE B'])))
  await page.screenshot({ path: `${dir}/d${di}-typed.png` })
  await closeAir(page, 'D', 'done')
  await press(page, await airBtn(page, di, 1), 'D')
  await setTraffic(page, 'D', ['ORIG TWO'])
  await closeAir(page, 'D', 'x')
  const r = await signAndPublish(page, di)
  console.log('day', di, JSON.stringify(r))
  await page.screenshot({ path: `${dir}/d${di}-after-publish.png` })
}
console.log(JSON.stringify((await readWorld(page)).traffic.slice(0, 2)))
console.log('dayApproved', await page.evaluate(() => [0, 1].map(i => window.dayApproved(i))))
console.log('errors', w.errors)
await w.browser.close()
