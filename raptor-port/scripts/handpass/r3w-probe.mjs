/* Round 3's sentences — the host's first probe of the route (r3w-lib.mjs): sign in, Edit Schedule, each day's warning
   list opened, every line's code, words, items and ✕ hover read as drawn. */
import { open, go, pic, freshOut } from './r3w-lib.mjs'
console.log('r3w-probe v1')
freshOut()
const { browser, page, errors } = await open()
const me = await page.evaluate(() => { const w = window; return { who: w.ME && (w.ME.cs || w.ME.id), cur: w.CURPAGE } })
console.log('signed in', JSON.stringify(me))
await go(page, 'editsched')
for (let di = 0; di < 7; di++) {
  await page.evaluate(i => {
    const d = document.querySelector(`#eWeek .day[data-day="${i}"]`)
    const t = d && d.querySelector(`[data-daywarn="${i}"]`); if (t && !d.querySelector(`[data-dwbox="${i}"]`)?.classList.contains('open')) t.click()
  }, di)
  await page.waitForTimeout(300)
  const rows = await page.evaluate(i => {
    const d = document.querySelector(`#eWeek .day[data-day="${i}"]`)
    if (!d) return null
    return [...d.querySelectorAll('.witem[data-wix]')].map(e => ({ code: e.querySelector('.wcode')?.textContent, txt: e.innerText.replace(/\s+/g, ' ').slice(0, 110), btn: e.querySelector('button.witem-mute')?.getAttribute('title') }))
  }, di)
  console.log(`day ${di}:`, JSON.stringify(rows, null, 0))
}
await pic(page, 'edit-week')
console.log('errors', errors.length, errors.slice(0, 3))
await browser.close()
