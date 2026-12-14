// rr-a-probe v2 (walker A) — the war's tabs, the page names
import * as L from './rr-a-lib.mjs'
const { sleep, say } = L
console.log('rr-a-probe v2')
const { s, ids } = await L.world(L.DESK, 'probe2')
say(await s.page.evaluate(() => ({
  tabs: [...document.querySelectorAll('[data-testid^="lw-tab"]')].map(e => [e.dataset.testid, e.textContent.trim().slice(0, 20), Math.round(e.getBoundingClientRect().width)]),
  nav: [...document.querySelectorAll('#topnav a')].map(a => [a.dataset.page, a.textContent.trim()]),
  y: scrollY, h: document.documentElement.scrollHeight, ih: innerHeight })))
await L.finish()
