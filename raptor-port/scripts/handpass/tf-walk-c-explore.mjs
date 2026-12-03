/* walker C: explore the demo world — which days are published, the Traffic buttons, the selectors (no writes) */
import { openWorld, go, picDir, readAir, readWorld } from './tf-walk-c-lib.mjs'
console.log('tf-walk-c-explore v1')
const size = process.argv[2] || 'D'
const dir = picDir('explore-' + size)
const w = await openWorld(size, 'a')
const { page } = w
for (const pg of ['viewsched', 'editsched']) {
  await go(page, pg)
  const info = await page.evaluate(() => {
    const wk = document.querySelector(window.CURPAGE === 'viewsched' ? '#vWeek' : '#eWeek')
    return [...wk.querySelectorAll('section.day, .day')].slice(0, 7).map((s, i) => ({
      i,
      head: (s.querySelector('.dhead, .day-head, header') || s).innerText.split('\n').slice(0, 4).join(' | ').slice(0, 160),
      air: [...s.querySelectorAll('[data-air]')].map(b => b.dataset.air + (b.dataset.airver ? '@' + b.dataset.airver : '')),
      selects: [...s.querySelectorAll('select')].map(x => x.className + '/' + Object.keys(x.dataset).join(',') + ':' + [...x.options].map(o => o.value + '=' + o.text).join(';')),
      verBtns: [...s.querySelectorAll('button')].filter(b => /AL|ORIG|Original|Plan|Draft/i.test(b.textContent)).map(b => b.textContent.trim().slice(0, 30) + '{' + Object.keys(b.dataset).join(',') + '}').slice(0, 8),
    }))
  })
  console.log('== ' + pg)
  for (const d of info) console.log(JSON.stringify(d))
  await page.screenshot({ path: `${dir}/${pg}.png` })
}
const wr = await readWorld(page)
console.log('approved days:', await page.evaluate(() => (window.DAYS || []).map((d, i) => d.dow + ':' + (window.dayApproved ? window.dayApproved(i) : '?'))))
console.log(JSON.stringify(wr.traffic.map(d => d.map(g => g.label + '[' + g.traffic.length + ']').join(' ')), null, 0))
console.log('errors', w.errors)
await w.browser.close()
