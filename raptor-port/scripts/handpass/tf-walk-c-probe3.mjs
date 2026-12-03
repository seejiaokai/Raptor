/* walker C: find the ALL AVAIL placeholder, the SODB "+ ADD", stores C, an input label — attributes as drawn */
import { openWorld, go, picDir, readAir, press } from './tf-walk-c-lib.mjs'
console.log('tf-walk-c-probe3 v1')
const size = process.argv[2] || 'D'
const dir = picDir('probe3-' + size)
const w = await openWorld(size, 'a'); const { page } = w
await go(page, 'editsched')
const info = await page.evaluate(() => {
  const at = e => e.tagName + '.' + (e.className || '').toString().slice(0, 40) + '{' + Object.entries(e.dataset).map(([k, v]) => k + '=' + v).join(',') + '}' + (e.getBoundingClientRect().width > 0 ? '' : '(hidden)')
  const day = document.querySelectorAll('#eWeek section.day')[0]
  const adds = [...day.querySelectorAll('*')].filter(e => e.children.length === 0 && /\+ ADD/.test(e.textContent)).slice(0, 4).map(e => at(e) + ' parent ' + at(e.parentElement))
  const ph = [...document.querySelectorAll('*')].filter(e => e.children.length === 0 && /^ALL AVAIL$/.test(e.textContent.trim())).slice(0, 4).map(e => at(e) + ' parent ' + at(e.parentElement))
  const st = [...day.querySelectorAll('[data-stcfg]')].slice(0, 3).map(at)
  const inp = [...day.querySelectorAll('[data-inpedit]')].slice(0, 3).map(e => at(e) + ' "' + e.textContent.trim().slice(0, 30) + '"')
  const dinfo = [...day.querySelectorAll('[data-dayinfo]')].map(at)
  const cnt = [...day.querySelectorAll('[data-oilsent]')].map(at)
  return { adds, ph, st, inp, dinfo, cnt }
})
console.log(JSON.stringify(info, null, 1))
console.log('errors', w.errors)
await w.browser.close()
