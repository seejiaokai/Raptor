// e-probe - read-only look at the Leave War's month buttons and Raven's cells on the u24 world (walker E, U5)
import { world, signIn, go, tap, sleep, say, close, closeAll } from './e-lib.mjs'
import { st, vis, TT } from './e-more.mjs'
say('e-probe v1')
const w = await world({ phone: false, state: st('u24') })
try {
  await signIn(w, 'ad9'); await go(w, 'leavewar'); await sleep(1500)
  const r = await w.page.evaluate(() => ({ months: [...document.querySelectorAll('[data-testid^="month-"]')].map(e => e.dataset.testid + ':' + e.textContent.trim() + ':' + (e.getBoundingClientRect().width > 1)), tabs: [...document.querySelectorAll('[data-testid^="lw-tab"]')].map(e => e.dataset.testid), cells: [...document.querySelectorAll('[data-testid^="cell-rav9-"]')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.dataset.testid).slice(0, 3).concat(['...']).concat([...document.querySelectorAll('[data-testid^="cell-rav9-"]')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.dataset.testid).slice(-3)) }))
  say(JSON.stringify(r))
  await w.page.screenshot({ path: '.tmp/n232-e/probe-lw.png' })
} finally { await close(w); await closeAll() }
