// d-s9 v1 (chat 226, walker D) - last, in a fresh copy of the base world (world.json, d-world's presses): U14m (a request
// asking as "Merlin" - Give access on the roster), U39 (a distinctive sign-in and the positive control).
// U40 is not walked: no door posts a man out to another squadron ("Transfer to Sqn" is left out until the Transfer step,
// his D2659). node scripts/handpass/n226/d/d-s9.mjs [ONLY=u14m,u39]   (from raptor-port/)
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { mk, done, closeAll, signIn, signOut, as, users, pick, hit, vis, sleep, say, J, map, compact, rowsIn, has, find, clearFind,
  tick, clearTicks, rowTap, foldTap, lineBtn, openRow, pShot, shot, waitNote, barSq, badge, row, want, TMP, URL_ } from './d-lib.mjs'
import { request, archiveMerlin } from './d-world.mjs'
say('d-s9 v1')
const W = f => JSON.parse(readFileSync(resolve(TMP, f), 'utf8'))
const C = m => compact(m)

if (want('u14m')) {
  const s = await mk({ state: W('world.json') })
  try {
    await request(s, 'walkmer@mail', 'm1', '149', 'Merlin', 'ML', 'Pilot')
    await signIn(s, 'kestrel'); await users(s); const m0 = await map(s)
    await hit(s, '#admWaiting [data-approve]:first-of-type', 500)
    const g = await s.page.evaluate(() => ({ roster: document.querySelector('#apvModeRoster')?.getAttribute('aria-pressed'), pid: document.querySelector('#apvPid')?.value, pidText: document.querySelector('#apvPid')?.selectedOptions[0]?.textContent, note: [...document.querySelectorAll('#apvNote')].map(e => e.textContent.trim()), go: document.querySelector('#apvGo')?.textContent }))
    const p1 = await pShot(s, 'U14m-1-give-on-roster', { maxH: 700 })
    /* the box opened empty (first run): Give access pressed as it opened, then Merlin picked by hand and pressed again */
    await hit(s, '#apvGo', 150); const n0 = await waitNote(s); await sleep(800); const p0 = await pShot(s, 'U14m-2-give-unpicked-pressed', { maxH: 700 })
    const opt = await s.page.evaluate(() => [...document.querySelector('#apvPid').options].find(o => /^Merlin\b/.test(o.textContent.trim()))?.value)
    if (opt) await vis(s, '#apvPid').first().selectOption(opt); await sleep(300)
    const g2 = await s.page.evaluate(() => ({ pidText: document.querySelector('#apvPid')?.selectedOptions[0]?.textContent, note: [...document.querySelectorAll('#apvNote')].map(e => e.textContent.trim()) }))
    row('U14m RECORD Give access pressed with the roster box as it opened (empty)', 'RECORD', `note "${n0}"; then picked ${J(g2)}`, p0)
    await hit(s, '#apvGo', 150); const n = await waitNote(s); await sleep(500); const m1 = await map(s)
    await signOut(s); await signIn(s, 'walkmer@mail', 'm1'); const who = { bar: await barSq(s), badge: await badge(s) }
    row('U14m a request as "Merlin": Give access opens on the roster with Merlin; "<sign-in> can sign in now"; People · 10; the sign-in is Merlin', g.roster === 'true' && /Merlin/.test(g.pidText || '') && /walkmer@mail can sign in now/.test(n) && has(m1, /^HEAD:People · 10$/) && who.bar === '149' && /Merlin/.test(who.badge || '') ? 'PASS' : 'FAIL',
      `before ${C(m0).slice(0, 60)}; form ${J(g)}; note "${n}"; after ${C(m1).slice(0, 110)}; signed in ${J(who)}`, p1)
    row('U14m errors', s.errs.length ? 'FAIL' : 'PASS', J(s.errs))
  } finally { await done(s) }
}

if (want('u39')) {
  const s = await mk({ state: W('world.json') })
  try {
    await signIn(s, 'saber'); await pick(s, 142); await users(s)
    await find(s, 'Ranger'); await rowTap(s, 'Ranger', 'p'); await vis(s, '#accEdName').first().fill('zebra.quagga@mail'); await hit(s, '#accEdSave', 200); const n0 = await waitNote(s); await sleep(500)
    await clearFind(s)
    const free = []
    for (const q of ['zebra', 'quagga']) { await find(s, q); free.push(q + ': ' + C(await map(s))) }
    row('U39 set-up: Ranger\'s sign-in zebra.quagga@mail saved on 142; 142\'s page finds only him', /Saved/.test(n0) && free.every(f => /p\[Ranger\]$/.test(f)) ? 'PASS' : 'FAIL', `note "${n0}"; ${J(free)}`)
    await find(s, 'zebra'); const m1 = await map(s); const p1 = await pShot(s, 'U39-1-142-zebra')
    await as(s, 'hunter'); await users(s); await find(s, 'zebra'); const m1b = await map(s)
    row('U39.1 on 142 "zebra" -> Ranger on People (Saber, Hunter)', J(rowsIn(m1, 'p')) === J(['Ranger']) && J(rowsIn(m1b, 'p')) === J(['Ranger']) ? 'PASS' : 'FAIL', `${C(m1)} | Hunter ${C(m1b)}`, p1)
    const cmp = async (label) => {
      await find(s, 'zzqq'); const z = await map(s); const out = []
      for (const q of ['zebra', 'quagga', 'zebra.quagga@mail']) { await find(s, q); const m = await map(s); const same = J(m.toks.slice(1)) === J(z.toks.slice(1)) && J(m.geo.slice(1).map(g => g.y)) === J(z.geo.slice(1).map(g => g.y)); out.push(`${q}:${same ? 'same' : 'DIFF ' + C(m)}`) }
      return `${label}: zzqq ${C(z)} -> ${out.join(', ')}`
    }
    const res = []
    await as(s, 'kestrel'); await users(s); await find(s, 'Ranger'); const m2 = await map(s)
    row('U39.2 on 149 "Ranger" -> under 142', J(rowsIn(m2, 'f')) === J(['Ranger']) ? 'PASS' : 'FAIL', C(m2))
    res.push(await cmp('Kestrel plain')); const p3 = await pShot(s, 'U39-3-149-zebra')
    await tick(s, 'seat', 'Pilots'); res.push(await cmp('Pilots')); await clearTicks(s)
    await hit(s, '#accAddOpen', 300); await vis(s, '#accAddCs').first().fill('Walkz'); res.push(await cmp('Add filled')); await hit(s, '#accAddCancel', 300)
    /* requests waiting and Merlin archived, made through the app */
    await signOut(s); await request(s, 'nova@mail', 'n1', '149', 'Nova', 'NV', 'Pilot'); await request(s, 'blaze@mail', 'b1', '149', 'Blaze', 'BZ', 'WSO')
    await signIn(s, 'kestrel'); await users(s); res.push(await cmp('requests waiting'))
    await clearFind(s); await archiveMerlin(s); res.push(await cmp('requests + Merlin archived'))
    await tick(s, 'seat', 'Pilots'); await hit(s, '#accAddOpen', 300); await vis(s, '#accAddCs').first().fill('Walkz'); res.push(await cmp('all together')); const p4 = await pShot(s, 'U39-4-all-together', { from: 'bar' })
    await hit(s, '#accAddCancel', 300); await clearTicks(s); await clearFind(s)
    /* 5: Ranger's unsaved short row hidden by the search */
    await foldTap(s, 142); await rowTap(s, 'Ranger', 142); await hit(s, lineBtn(149, 'none'), 300); res.push(await cmp('Ranger\'s unsaved short row held')); await clearFind(s); await hit(s, '#accEdCancel', 300).catch(() => {}); await foldTap(s, 142)
    row('U39.3-5 "zebra", "quagga", "zebra.quagga@mail" identical to "zzqq" on 149 in every set-up (Kestrel)', res.every(r => !/DIFF/.test(r)) ? 'PASS' : 'FAIL', J(res), [p3, p4])
    const res6 = []
    await as(s, 'hunter'); await pick(s, 149); await users(s); res6.push(await cmp('Hunter on 149'))
    await as(s, 'saber'); await pick(s, 149); await users(s); res6.push(await cmp('Saber on 149'))
    await pick(s, 150); await users(s); res6.push(await cmp('Saber on 150'))
    await as(s, 'mako'); await users(s); res6.push(await cmp('Mako on 150'))
    row('U39.6 the same as Hunter and Saber on 149, Saber and Mako on 150', res6.every(r => !/DIFF/.test(r)) ? 'PASS' : 'FAIL', J(res6), await pShot(s, 'U39-6-mako-150'))
    await as(s, 'saber'); await pick(s, 142); await users(s); await find(s, 'zebra'); await rowTap(s, 'Ranger', 'p'); await vis(s, '#accEdName').first().fill('us'); await hit(s, '#accEdSave', 200); const n7 = await waitNote(s); await sleep(400); await clearFind(s)
    await as(s, 'ranger'); const back = await barSq(s)
    row('U39.7 clean up: Ranger\'s "us" restored', /Saved/.test(n7) && back === '142' ? 'PASS' : 'FAIL', `note "${n7}"; Ranger signs in with "us": bar ${back}`)
    row('U39 errors', s.errs.length ? 'FAIL' : 'PASS', J(s.errs))
  } finally { await done(s) }
}
row('U40 a man posted out from tomorrow', 'NOT WALKED', 'set-up unreachable through the app: no door posts Osprey out TO 142 - the Leave War\'s posting sheet leaves "Transfer to Sqn" out until the Transfer step (his D2659, the code\'s own note in OutcomeChips); planting it is barred (D2955). Tomorrow\'s side was set aside by the list already.')
await closeAll()
