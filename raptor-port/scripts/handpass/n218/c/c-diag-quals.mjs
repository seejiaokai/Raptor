// c-diag-quals v1 - walker C: where does the typed add form go when Admin is left for Quals? Three routes back:
// (a) Admin -> Users by the top nav; (b) Quals' "+ Add person"; (c) Admin -> another card -> Users (never leaving Admin).
import { resolve } from 'node:path'
import * as L from './c-lib.mjs'
const { world, signIn, adminCat, openAdd, form, fillPerson, shot, say, sleep, tap, close, closeAll, go, row, dump } = L
say('c-diag-quals v1')
const BASE = await L.baseWorld(resolve(L.ROOT, '.tmp/n218c/world.json'))
for (const phone of [false, true]) for (const route of ['nav', 'quals-opener', 'card', 'sched-nav']) {
  const w = await world({ state: BASE, now: '2026-07-15T21:00:00', phone })
  try {
    await signIn(w, 'ad'); await adminCat(w, 'Users'); await openAdd(w)
    await fillPerson(w, { cs: 'Bandit', ini: 'BD', seat: /^WSO/i, cat: 'B' })
    const f0 = await form(w)
    if (route === 'nav') { await go(w, 'quals'); await adminCat(w, 'Users') }
    if (route === 'sched-nav') { await go(w, 'viewsched'); await adminCat(w, 'Users') }
    if (route === 'quals-opener') { await go(w, 'quals'); await tap(w, '#qAddToggle', 1000) }
    if (route === 'card') { await adminCat(w, 'Data'); await adminCat(w, 'Users') }
    const f1 = await form(w); const p = await shot(w, `diag-quals-${route}`)
    row(`A-S19/F-S15 diag: typed form, Admin left by ${route}, back`, w.P, 'RECORD', `before cs=${f0.cs} seat=${f0.seat}; back: open=${f1.open} cs='${f1.cs}' seat='${f1.seat}' cat='${f1.cat}'`, [p])
  } catch (e) { say('ERR', String(e).split('\n')[0]) }
  await close(w)
}
dump('c-diag-quals.json'); await closeAll()
