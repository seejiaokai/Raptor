// c299-a-explore v1 (walker A) — look at Display's markup and words before writing the scenarios
import * as L from './c299-lib.mjs'
L.lot('x-explore', 'v1')
const p = await L.profile()
const s = await L.win(p)
await L.signIn(s, 'ad')
await L.display(s)
await L.dspOpen(s, 149, 'open')
const d = await s.page.evaluate(() => {
  const pg = document.querySelector('#page-admin')
  const row = document.querySelector('[data-testid="display-row-149"]')
  const pane = [...document.querySelectorAll('#page-admin *')].find(e => /Squadron colours/i.test(e.textContent) && e.children.length > 2)
  return { rowHtml: row ? row.outerHTML.slice(0, 3500) : null, text: (document.querySelector('.dsp-pane, [data-testid="display-pane"]') || pane || pg).textContent.replace(/\s+/g, ' ').slice(0, 900),
    preview: document.querySelector('.dsp-preview')?.outerHTML.slice(0, 3000) }
})
console.log(JSON.stringify(d, null, 1))
console.log(JSON.stringify(await L.dspState(s)))
await L.finish()
