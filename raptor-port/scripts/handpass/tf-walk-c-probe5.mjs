/* walker C: build the fixture once and show the faces */
import { openWorld, go, picDir, readAir, readWorld, press } from './tf-walk-c-lib.mjs'
import { buildFixture } from './tf-walk-c-fix.mjs'
console.log('tf-walk-c-probe5 v1')
const size = process.argv[2] || 'D'
const dir = picDir('probe5-' + size)
const w = await openWorld(size, 'a'); const { page } = w
console.log(JSON.stringify(await buildFixture(page, size)))
console.log((await readWorld(page)).pend)
await page.screenshot({ path: `${dir}/edit.png` })
await go(page, 'viewsched')
await page.screenshot({ path: `${dir}/view.png` })
console.log('errors', w.errors)
await w.browser.close()
