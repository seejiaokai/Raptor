/* Walker A — exploration only: dump the edit week's day-0 cells (paths, words) and puck markup, to find selectors. */
import { open, go, pic, freshOut } from './r3w-lib.mjs'
console.log('r3w-a-explore v1')
freshOut()
const { browser, page, errors } = await open()
await go(page, 'editsched')
const out = await page.evaluate(() => {
  const d = document.querySelector('#eWeek .day[data-day="0"]')
  const txt = [...d.querySelectorAll('[data-txt]')].map(e => e.dataset.txt + ' = ' + e.textContent.trim()).slice(0, 80)
  const pucks = [...d.querySelectorAll('[data-pid], .puck, [data-slot]')].slice(0, 12).map(e => e.outerHTML.slice(0, 260))
  const attrs = new Set()
  d.querySelectorAll('*').forEach(e => { for (const a of e.attributes) if (a.name.startsWith('data-')) attrs.add(a.name) })
  return { txt, pucks, attrs: [...attrs] }
})
console.log(out.txt.join('\n'))
console.log('---- pucks')
console.log(out.pucks.join('\n'))
console.log('---- attrs', out.attrs.join(' '))
console.log('errors', errors)
await browser.close()
