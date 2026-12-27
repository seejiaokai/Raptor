// d-probe v1 - read-only calibration of the map read on the base world (Kestrel on 149): no search, "zzqq", "Ranger".
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { mk, done, closeAll, signIn, users, find, map, compact, say, TMP, J, topBoxes, filterOpen } from './d-lib.mjs'
say('d-probe v1')
const s = await mk({ state: JSON.parse(readFileSync(resolve(TMP, process.env.W || 'both.json'), 'utf8')) })
try {
  await signIn(s, 'ad9'); await users(s)
  for (const q of ['', 'zzqq', 'Ranger', 'Osprey', 'rl', 'Merlin', 'er']) { await find(s, q); const m = await map(s); say(`[${q}]`, compact(m), 'wide', m.wide) }
  say('top', J(await topBoxes(s)))
  await filterOpen(s)
  say('ticks', J(await s.page.evaluate(() => [...document.querySelectorAll('[data-ftick]')].map(b => b.dataset.ftick + '=' + b.textContent))))
  say('errs', J(s.errs))
} finally { await done(s); await closeAll() }
