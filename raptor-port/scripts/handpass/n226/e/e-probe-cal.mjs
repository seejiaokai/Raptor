// e-probe-cal v1 (walker E) - read-only: the archived row's Post in calendar, what it draws (arch world, Kestrel).
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { world, signIn, users, tap, sleep, say, FACT, close, closeAll, TMP, pidOf, shot } from './e-lib.mjs'
say('e-probe-cal v1')
const w = await world({ state: JSON.parse(readFileSync(resolve(TMP, 'arch.json'), 'utf8')) })
const p = w.page
try {
  await signIn(w, 'ad9'); await users(w)
  await tap(w, '#accArchToggle', 500)
  await tap(w, '#accArchList .acc-row[data-person="mer9"] .acc-tap', 600)
  await tap(w, '#accArPostIn', 700)
  FACT('cal', await p.evaluate(() => {
    const c = document.querySelector('.dcal'); if (!c) return 'no .dcal'
    const host = c.parentElement
    return { host: host.className + '#' + host.id, veil: [...document.body.children].map(e => e.tagName + '.' + e.className).slice(-4), month: c.dataset.month, min: c.dataset.min, max: c.dataset.max, days: [...c.querySelectorAll('button[data-iso]')].slice(0, 40).map(b => b.dataset.iso + (b.disabled ? '/off' : '') + '/' + b.className) }
  }))
  await shot(w, 'probe-cal')
} finally { await close(w); await closeAll() }
