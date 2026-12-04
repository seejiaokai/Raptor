/* walker C: the Common Programme's first row's slots */
import { openWorld, go } from './tf-walk-c-lib.mjs'
console.log('tf-walk-c-probe4 v1')
const w = await openWorld(process.argv[2] || 'D', 'a'); const { page } = w
await go(page, 'editsched')
console.log(JSON.stringify(await page.evaluate(() => {
  const day = document.querySelectorAll('#eWeek section.day')[0]
  return [...day.querySelectorAll('*')].filter(e => (e.children.length === 0 && /^07:45|^SODB/.test(e.textContent.trim())) || (e.value && /07:45|SODB/.test(e.value))).slice(0, 12).map(e => e.tagName + '.' + e.className + '{' + Object.entries(e.dataset).map(([k, v]) => k + '=' + v).join(',') + '} "' + e.textContent.trim().slice(0, 20) + '" w=' + Math.round(e.getBoundingClientRect().width))
}), null, 1))
await w.browser.close()
