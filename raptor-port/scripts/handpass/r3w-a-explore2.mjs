/* Walker A — exploration only: day 0's lines (crew by seat), sims, and the week's seat markup keys. */
import { open, go, freshOut } from './r3w-a-lib.mjs'
console.log('r3w-a-explore2 v1')
freshOut()
const { browser, page } = await open()
await go(page, 'editsched')
const o = await page.evaluate(() => {
  const d = window.DAYS[0]
  const f = (d.waves || []).map((w, gi) => `${gi} ${w.label} kind=${w.kind || ''}: ` + (w.formations || []).map((x, fi) => `[${fi} ${x.cs} ${x.msn} to ${x.to} ld ${x.ld} | ` + (x.aircraft || []).map((a, ai) => `${ai}${a.spare ? 'S' : ''}:${a.p || '-'}/${a.w || '-'}`).join(' ') + ']').join(' '))
  const sims = JSON.stringify(d.sims).slice(0, 600)
  const keys = [...document.querySelectorAll('#eWeek .day[data-day="0"] [data-slot]')].map(e => e.dataset.slot).filter(k => /^\d/.test(k)).slice(0, 40)
  const fills = [...document.querySelectorAll('#eWeek .day[data-day="0"] [data-fill]')].map(e => e.dataset.fill).slice(0, 20)
  const ppl = Object.entries(window.PEOPLE || {}).filter(([k, v]) => ['bane', 'pump', 'nact'].includes(k)).map(([k, v]) => k + '=' + v.cs)
  return { f, sims, keys, fills, ppl, rp: document.querySelectorAll('.rpuck[data-person]').length }
})
console.log(o.f.join('\n')); console.log('sims', o.sims); console.log('keys', o.keys.join(' ')); console.log('fills', o.fills.join(' ')); console.log(o.ppl, 'rpucks', o.rp)
await browser.close()
