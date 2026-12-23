// q-probe - read-only: the Leave War's month tabs on the phone (their test ids), to find the January tab.
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { world, signIn, go, sleep, say, close, closeAll, TMP } from './q-lib.mjs'
const w = await world({ phone: true, state: JSON.parse(readFileSync(resolve(TMP, 'world.json'), 'utf8')) })
try {
  await signIn(w, 'ad9'); await go(w, 'leavewar'); await sleep(1500)
  say('MONTHS', JSON.stringify(await w.page.evaluate(() => [...document.querySelectorAll('[data-testid^="month-"]')].map(e => e.dataset.testid + (e.getBoundingClientRect().width > 0 ? '' : '(hidden)')))))
} finally { await close(w); await closeAll() }
