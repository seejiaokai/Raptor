/* walker C: which pressable data-* doors each face draws on Monday (after the fixture) */
import { openWorld, go, picDir, readAir, readWorld, press } from './tf-walk-c-lib.mjs'
import { buildFixture } from './tf-walk-c-fix.mjs'
console.log('tf-walk-c-probe6 v1')
const size = process.argv[2] || 'D'
const dir = picDir('probe6-' + size)
const w = await openWorld(size, 'a'); const { page } = w
await buildFixture(page, size, () => {})
const dump = (root) => page.evaluate(r => {
  const R = document.querySelector(r); if (!R) return 'no root ' + r
  const day = R.querySelector('section.day') || R
  const keys = {}
  for (const e of day.querySelectorAll('*')) {
    if (!(e.getBoundingClientRect().width > 0)) continue
    for (const k of Object.keys(e.dataset)) { keys[k] = keys[k] || []; if (keys[k].length < 2) keys[k].push(e.dataset[k] + '<' + e.tagName.toLowerCase() + '.' + String(e.className).split(' ')[0] + '>') }
  }
  return keys
}, root)
await go(page, 'viewsched')
console.log('VIEW ISSUED', JSON.stringify(await dump('#vWeek')))
await page.locator('#vWeek select[data-vwork="0"]').selectOption({ index: 1 })
await page.waitForTimeout(500)
console.log('VIEW WORKING', JSON.stringify(await dump('#vWeek')))
await go(page, 'editsched')
console.log('EDIT LIVE', JSON.stringify(await dump('#eWeek')))
await press(page, page.locator('#eWeek [data-planmenu="0"]').first(), size)
const items = page.locator('button:visible', { hasText: /^Original/ })
console.log('Original items', await items.count())
await press(page, items.first(), size)
await page.screenshot({ path: `${dir}/edit-look.png` })
console.log('EDIT LOOK', JSON.stringify(await dump('#eWeek')))
console.log('errors', w.errors)
await w.browser.close()
