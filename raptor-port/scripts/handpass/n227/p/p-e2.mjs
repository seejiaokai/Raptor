// p-e2 - walker P: probe the Add form's post-in calendar (which days it offers), desktop Chromium, presses only
import { world, signIn, users, pick, tap, sleep, say, FACT, close, closeAll, shot } from './p-lib.mjs'
import { W } from './p-more.mjs'
say('p-e2 v1')
const w = await world({ phone: false, state: W('world') })
try {
  await signIn(w, 'ad'); await pick(w, 149); await users(w)
  await tap(w, '#accAddOpen', 700)
  FACT('box', await w.page.evaluate(() => { const b = document.querySelector('#accAddPostIn'); return b ? { tag: b.tagName, v: b.dataset.value, text: b.textContent.trim(), html: b.outerHTML.slice(0, 300) } : null }))
  await tap(w, '#accAddPostIn', 700)
  await shot(w, 'e2-cal')
  FACT('days', await w.page.evaluate(() => [...document.querySelectorAll('[data-iso]')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.dataset.iso + (b.disabled ? '-off' : '')).join(' ')))
  FACT('heads', await w.page.evaluate(() => [...document.querySelectorAll('.dcal-card button')].filter(b => b.getBoundingClientRect().width > 1 && !b.dataset.iso).map(b => (b.dataset.testid || '') + ':' + b.textContent.trim() + ':' + (b.getAttribute('aria-label') || ''))))
} finally { say('errs', JSON.stringify(w.errs)); await close(w); await closeAll() }
