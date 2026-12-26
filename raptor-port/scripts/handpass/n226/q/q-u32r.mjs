// q-u32r - U32's refusals on Add, walked again in a clean order (walker Q, chat 226): the first run's "missing details"
// step left only the initials blank, which D225 allows (blank initials are fine), so it added the man. Here: missing
// callsign, missing seat, then tap away, come back and type the callsign, and submit. World world.json, Kestrel on 149.
import { resolve } from 'node:path'
import { world, signIn, users, tap, sleep, say, FACT, usersRead, close, closeAll, TMP, press, shot, rowSel, noteNow, pidOf, toTop, TAPMS } from './q-lib.mjs'
say('q-u32r v1')
const w = await world({ state: resolve(TMP, 'world.json') })
const p = w.page
const vals = () => p.evaluate(() => Object.fromEntries(['accAddCs', 'accAddIni', 'accAddSeat', 'accAddCat', 'accAddName', 'accAddRole'].map(i => [i, document.getElementById(i)?.value ?? null])))
const errs = () => p.evaluate(() => [...document.querySelectorAll('#accAddBlock .od-err, #accAddBlock .cs-long, #accAddBlock [id$="Err"]')].filter(e => e.getBoundingClientRect().height > 0).map(e => e.textContent.trim()))
try {
  await signIn(w, 'ad9'); await users(w)
  const before = (await usersRead(w)).head
  await toTop(w); await tap(w, '#accAddOpen', 800)
  const seat = await p.evaluate(() => [...document.querySelector('#accAddSeat').options].find(o => /^Pilot/.test(o.textContent))?.value)
  /* missing callsign */
  await p.fill('#accAddIni', 'WK'); await p.selectOption('#accAddSeat', seat); await sleep(150); await p.selectOption('#accAddCat', 'B'); await p.fill('#accAddName', 'walkkb@mail'); await sleep(300)
  await press(w, '#accAdd', 'U32-r4a-missing-callsign', 900)
  FACT('U32r.noCs', { note: await noteNow(w), head: (await usersRead(w)).head, vals: await vals(), errs: await errs() })
  /* missing seat: callsign typed, seat put back to its blank */
  await p.fill('#accAddCs', 'Walkkb'); await p.selectOption('#accAddSeat', ''); await sleep(300)
  await press(w, '#accAdd', 'U32-r4b-missing-seat', 900)
  FACT('U32r.noSeat', { note: await noteNow(w), head: (await usersRead(w)).head, vals: await vals(), errs: await errs() })
  /* tap away, come back, retype; correct and submit */
  await p.touchscreen.tap(20, 860); await sleep(500)
  await p.fill('#accAddCs', ''); await tap(w, '#accAddCs', 300); await p.keyboard.type('Walkkb', { delay: 40 })
  await p.selectOption('#accAddSeat', seat); await sleep(200); await p.selectOption('#accAddCat', 'B'); await sleep(300)
  FACT('U32r.retyped', { vals: await vals(), errs: await errs() }); await shot(w, 'U32-r5a-retyped')
  await press(w, '#accAdd', 'U32-r5b-success', 1000)
  FACT('U32r.ok', { note: await noteNow(w), before, head: (await usersRead(w)).head, vals: await vals(), errs: await errs() })
  await tap(w, '#accAddCancel', 500)
  const kb = await pidOf(w, 'Walkkb'); FACT('U32r.row', (await usersRead(w)).people.find(x => x.pid === kb))
  await tap(w, rowSel(kb), 700); await tap(w, '#accEdDel', 500); await tap(w, '#accEdDel', 900); FACT('U32r.del', await noteNow(w)); FACT('U32r.end', (await usersRead(w)).head)
} finally { say('errs', JSON.stringify(w.errs)); FACT('tapms', TAPMS); await close(w); await closeAll() }
