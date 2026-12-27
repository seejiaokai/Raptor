// u4-probe - today's page in each question's states (desktop): the visible outline of Admin → Users, top to bottom.
// Reads only; the states are reached by presses (Filter ticks, the Add form) and the boxes' own input events.
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { world, signIn, users, tap, sleep, say, FACT, usersRead, close, closeAll, TMP, foldUnit, foldSel } from './u4-lib.mjs'
import { setVal, outline } from './u4-draw-lib.mjs'
const st = n => JSON.parse(readFileSync(resolve(TMP, n + '.json'), 'utf8'))
const phone = !!process.env.PHONE
async function at(stateName, fn) {
  const w = await world({ phone, state: st(stateName) })
  try { await signIn(w, 'ad9'); await users(w); await fn(w) } finally { say('  errs', JSON.stringify(w.errs)); await close(w) }
}
const dump = async (w, k) => FACT(k, await outline(w))
await at('wait', async w => {
  await dump(w, 'q1.none')
  await setVal(w, '#accFind', 'Viper'); await dump(w, 'q1.viper')
  await setVal(w, '#accFind', 'Osprey'); await dump(w, 'q1.osprey')
})
await at('world', async w => {
  await setVal(w, '#accFind', 'Viper'); await dump(w, 'base.viper')
  await setVal(w, '#accFind', 'Osprey'); await dump(w, 'base.osprey')
  await setVal(w, '#accFind', 'Ranger'); await dump(w, 'base.ranger')
})
await at('arch', async w => {
  await setVal(w, '#accFind', 'Osprey'); await dump(w, 'q2.osprey')
  await setVal(w, '#accFind', 'Viper'); await dump(w, 'q2.viper')
  await setVal(w, '#accFind', 'Merlin'); await dump(w, 'q2.merlin')
})
await at('world', async w => {
  await tap(w, '#accFilter', 500); await tap(w, '[data-ftick="seat:Pilots"]', 500); await tap(w, '#page-admin .od-head .adm-sub', 400)
  await dump(w, 'q3.pilots.none')
  await setVal(w, '#accFind', 'Ranger'); await dump(w, 'q3.a')
  await setVal(w, '#accFind', '')
  const u = await foldUnit(w, 142); await tap(w, foldSel(u), 700); await dump(w, 'q3.b.pilots')
  await tap(w, '#accFilter', 500); await tap(w, '[data-ftick="seat:Pilots"]', 400); await tap(w, '[data-ftick="seat:Personnel"]', 500); await tap(w, '#page-admin .od-head .adm-sub', 400)
  await dump(w, 'q3.b.personnel')
})
await at('world', async w => {
  await tap(w, '#accAddOpen', 700)
  FACT('q4.form', await w.page.evaluate(() => [...document.querySelectorAll('#page-admin input, #page-admin select')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.id + '=' + e.value)))
  await setVal(w, '#accAddCs', 'Viper')
  await setVal(w, '#accFind', 'Viper'); await dump(w, 'q4.viper')
  FACT('q4.cs', await w.page.inputValue('#accAddCs'))
  await setVal(w, '#accFind', 'Osprey'); await dump(w, 'q4.osprey')
  await setVal(w, '#accFind', ''); FACT('q4.cleared.cs', await w.page.inputValue('#accAddCs'))
})
await closeAll()
