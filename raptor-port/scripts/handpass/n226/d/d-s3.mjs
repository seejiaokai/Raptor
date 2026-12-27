// d-s3 v1 (chat 226, walker D) - U07..U13: the search state by state (nothing matches, one group at a time, folding a
// matching group, People and a fold together, folds kept, Filter, waiting requests). Worlds: world.json, wait.json.
// node scripts/handpass/n226/d/d-s3.mjs [ONLY=u07,...]   (from raptor-port/)
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { mk, done, closeAll, signIn, users, hit, vis, sleep, say, J, map, compact, rowsIn, has, find, clearFind,
  filterOpen, filterClose, tick, ticks, clearTicks, rowTap, foldTap, openRow, pShot, shotEl, row, want, TMP } from './d-lib.mjs'
say('d-s3 v1')
const W = f => JSON.parse(readFileSync(resolve(TMP, f), 'utf8'))
const C = m => compact(m)
const seq = m => m.toks.map(k => k.replace(/^([pfa]):.*/, '$1')).filter((k, i, a) => !(/^[pfa]$/.test(k) && a[i - 1] === k))
const is = (m, arr) => J(seq(m)) === J(arr)
const fRows = m => rowsIn(m, 'f'), pRows = m => rowsIn(m, 'p')
const FB = async s => s.page.evaluate(() => { const b = document.querySelector('#accFilter'); return b.textContent.trim() + (b.classList.contains('on') ? '*' : '') })
async function world(f, who = 'kestrel') { const s = await mk({ state: W(f) }); await signIn(s, who); await users(s); return s }

/* ---------------- U07 ---------------- */
if (want('u07')) {
  const s = await world('world.json')
  try {
    const m0 = C(await map(s))
    await find(s, 'zzqq'); let m = await map(s)
    row('U07.1 "zzqq": one line only', is(m, ['TOP[zzqq|Filter|add]', 'NOMATCH']) ? 'PASS' : 'FAIL', C(m), await pShot(s, 'U07-1-zzqq', { from: 'bar' }))
    await find(s, ''); await vis(s, '#accFind').first().click()
    await s.page.keyboard.type('z'); await sleep(500); const mz = await map(s); const pz = await pShot(s, 'U07-2a-z')
    /* frame sampler: read the page on every frame for 700ms after the second "z" (inspection only) */
    await s.page.evaluate(() => { window.__fr = []; const t0 = performance.now(); const f = () => { const sh = e => !!e && e.getBoundingClientRect().height > 1; window.__fr.push([sh(document.querySelector('#accNoMatch')) ? 'N' : '-', document.querySelectorAll('[data-fold]').length, document.querySelectorAll('.acc-row[data-person]').length].join('')); if (performance.now() - t0 < 700) requestAnimationFrame(f) }; requestAnimationFrame(f) })
    await s.page.keyboard.type('z'); await sleep(800)
    const fr = await s.page.evaluate(() => [...new Set(window.__fr)].join(' > '))
    const mzz = await map(s)
    row('U07.2 "z" then "zz"', is(mz, ['TOP[z|Filter|add]', 'FOLD:▾ 142 · 61 people', 'f']) && J(fRows(mz)) === J(['Zenith', 'Zulu']) && is(mzz, ['TOP[zz|Filter|add]', 'NOMATCH']) ? 'PASS' : 'FAIL', `${C(mz)} || ${C(mzz)} || frames (noMatch,folds,rows) ${fr}`, [pz, await pShot(s, 'U07-2b-zz')])
    await clearFind(s); m = await map(s)
    row('U07.3 cleared: whole page', C(m) === m0 ? 'PASS' : 'FAIL', C(m))
    await find(s, '   '); m = await map(s)
    row('U07.4 three spaces = no search', C(m).replace('TOP[   |', 'TOP[|') === m0 && !has(m, /NOMATCH/) ? 'PASS' : 'FAIL', C(m), await pShot(s, 'U07-4-spaces', { maxH: 300 }))
    const r = {}
    for (const q of ['OSPREY', ' osprey ']) { await find(s, q); r[q] = C(await map(s)) }
    row('U07.5 "OSPREY" and " osprey "', Object.values(r).every(x => /HEAD:People · 10 \/ COLS \/ p\[Osprey\]$/.test(x)) ? 'PASS' : 'FAIL', J(r), await pShot(s, 'U07-5-osprey-spaced'))
    row('U07 errors', s.errs.length ? 'FAIL' : 'PASS', J(s.errs))
  } finally { await done(s) }
}

/* ---------------- U08 ---------------- */
if (want('u08')) {
  const s = await world('world.json')
  try {
    await foldTap(s, 150)
    const res = []
    await find(s, 'Ranger'); let m = await map(s)
    res.push(['U08.1 Ranger', is(m, ['TOP[Ranger|Filter|add]', 'FOLD:▾ 142 · 61 people', 'f']) && J(fRows(m)) === J(['Ranger']), C(m), await pShot(s, 'U08-1-ranger', { from: 'bar' })])
    await find(s, 'Osprey'); m = await map(s)
    res.push(['U08.2 Osprey', is(m, ['TOP[Osprey|Filter|add]', 'HEAD:People · 10', 'COLS', 'p']) && J(pRows(m)) === J(['Osprey']), C(m), await pShot(s, 'U08-2-osprey')])
    await find(s, 'Mako'); m = await map(s)
    res.push(['U08.3 Mako', is(m, ['TOP[Mako|Filter|add]', 'FOLD:▾ 150 · 1 person', 'f']) && J(fRows(m)) === J(['Mako']), C(m), await pShot(s, 'U08-3-mako')])
    await find(s, 'zzqq'); m = await map(s)
    res.push(['U08.4 zzqq', is(m, ['TOP[zzqq|Filter|add]', 'NOMATCH']), C(m), null])
    await clearFind(s); m = await map(s)
    res.push(['U08.5 cleared: 150 open, 142 closed', /^TOP\[\|Filter\|add\] \/ WAITING \/ NOWAIT \/ RULE \/ HEAD:People · 10/.test(C(m)) && /RULE \/ FOLD:▸ 142 · 61 people \/ FOLD:▾ 150 · 1 person \/ f\[Mako\]$/.test(C(m)), C(m), await pShot(s, 'U08-5-cleared', { maxH: 1000 })])
    await find(s, 'Range'); m = await map(s)
    res.push(['U08.6 Range', is(m, ['TOP[Range|Filter|add]', 'FOLD:▾ 142 · 61 people', 'f']) && J(fRows(m)) === J(['Ranger']), C(m), null])
    for (const [id, ok, saw, pic] of res) row(id, ok ? 'PASS' : 'FAIL', saw, pic)
    row('U08 errors', s.errs.length ? 'FAIL' : 'PASS', J(s.errs))
  } finally { await done(s) }
}

/* ---------------- U09 ---------------- */
if (want('u09')) {
  for (const run of ['closed', 'open']) {
    const s = await world('world.json')
    try {
      if (run === 'open') await foldTap(s, 142)
      const out = []
      await find(s, 'Ranger'); const a = await map(s)
      await foldTap(s, 142); const b = await map(s); const pb = await pShot(s, `U09-${run}-2-folded-in-search`)
      await foldTap(s, 142); const c = await map(s)
      await foldTap(s, 142); await find(s, 'Range'); const d = await map(s)
      await foldTap(s, 142); await vis(s, '#accFind').first().click(); await s.page.keyboard.press('End'); await s.page.keyboard.type('x'); await sleep(300); await s.page.keyboard.press('Backspace'); await sleep(400); const d2 = await map(s)
      await clearFind(s); const e = await map(s)
      const ok = is(a, ['TOP[Ranger|Filter|add]', 'FOLD:▾ 142 · 61 people', 'f']) && is(b, ['TOP[Ranger|Filter|add]', 'FOLD:▸ 142 · 61 people']) && !has(b, /NOMATCH/)
        && J(fRows(c)) === J(['Ranger']) && J(fRows(d)) === J(['Ranger']) && J(fRows(d2)) === J(['Ranger']) && has(e, run === 'closed' ? /^FOLD:▸ 142/ : /^FOLD:▾ 142/)
      row(`U09 (142 ${run} before) fold during search never "Nobody matches"; reopened by a new search; cleared as before`, ok ? 'PASS' : 'FAIL',
        `1 ${C(a)} | 2 ${C(b)} | 3 ${C(c)} | 4 Range ${C(d)}; add+delete a letter ${C(d2)} | 5 cleared: ${e.toks.find(k => k.startsWith('FOLD:') && k.includes('142'))}`, [pb, await pShot(s, `U09-${run}-5-cleared`, { maxH: 500 })])
      row(`U09 ${run} errors`, s.errs.length ? 'FAIL' : 'PASS', J(s.errs))
    } finally { await done(s) }
  }
}

/* ---------------- U10 ---------------- */
if (want('u10')) {
  const s = await world('world.json')
  try {
    await find(s, 'rl'); let m = await map(s)
    row('U10.1 "rl"', is(m, ['TOP[rl|Filter|add]', 'HEAD:People · 10', 'COLS', 'p', 'RULE', 'FOLD:▾ 142 · 61 people', 'f']) && J(pRows(m)) === J(['Merlin']) && J(fRows(m)) === J(['Marlin']) ? 'PASS' : 'FAIL', C(m), await pShot(s, 'U10-1-rl'))
    await find(s, 'hunter'); m = await map(s)
    const ok2a = is(m, ['TOP[hunter|Filter|add]', 'HEAD:People · 10', 'COLS', 'p', 'RULE', 'FOLD:▾ 142 · 61 people', 'f']) && J(pRows(m)) === J(['Hunter']) && J(fRows(m)) === J(['Hunter'])
    const p2 = await pShot(s, 'U10-2a-hunter')
    await foldTap(s, 142); const m2 = await map(s)
    row('U10.2 "hunter" in two places; fold 142 keeps People\'s', ok2a && J(pRows(m2)) === J(['Hunter']) && has(m2, /^FOLD:▸ 142 · 61 people$/) && has(m2, /^HEAD:People · 10$/) ? 'PASS' : 'FAIL', `${C(m)} || folded: ${C(m2)}`, [p2, await pShot(s, 'U10-2b-hunter-142-folded')])
    await foldTap(s, 142)
    await rowTap(s, 'Hunter', 'p'); const e1 = await s.page.evaluate(() => [...document.querySelectorAll('#page-admin .acc-edit')].filter(e => e.getBoundingClientRect().height > 1).map(e => e.closest('[data-testid]')?.dataset.testid))
    await rowTap(s, 'Hunter', 142); const e2 = await s.page.evaluate(() => [...document.querySelectorAll('#page-admin .acc-edit')].filter(e => e.getBoundingClientRect().height > 1).map(e => e.closest('[data-testid]')?.dataset.testid))
    const p3 = await pShot(s, 'U10-3-hunter-copy-pressed', { maxH: 900 })
    row('U10.3 only the copy just pressed has an editor', J(e1) === J(['acc-groups']) && J(e2) === J(['acc-folds']) ? 'PASS' : 'FAIL', `after People press ${J(e1)}; after 142 copy press ${J(e2)}`, p3)
    await hit(s, '#accEdCancel', 300).catch(() => {})
    await find(s, 'ad'); m = await map(s)
    row('U10.4 "ad": Kestrel on People; Blade and Nomad under 142', J(pRows(m)) === J(['Kestrel']) && J(fRows(m)) === J(['Blade', 'Nomad']) ? 'PASS' : 'FAIL', C(m), await pShot(s, 'U10-4-ad'))
    await find(s, 'er'); m = await map(s)
    const az = l => J(l) === J([...l].sort((a, b) => a.localeCompare(b)))
    row('U10.5 rows A to Z in each group ("er")', az(pRows(m)) && az(fRows(m)) && fRows(m).length === 14 ? 'PASS' : 'FAIL', C(m) + ' | 142 rows ' + J(fRows(m)))
    row('U10 errors', s.errs.length ? 'FAIL' : 'PASS', J(s.errs))
  } finally { await done(s) }
}

/* ---------------- U11 ---------------- */
if (want('u11')) {
  const s = await world('world.json')
  try {
    const st = m => m.toks.filter(k => /^FOLD/.test(k)).join(' ; ')
    await foldTap(s, 150); await find(s, 'Ranger'); const a = await map(s)
    await clearFind(s); const b = await map(s)
    await foldTap(s, 142); await find(s, 'Ranger'); await foldTap(s, 142); const c0 = await map(s); await clearFind(s); const c = await map(s)
    const before4 = st(c)
    await find(s, 'Osprey'); await clearFind(s); const d = await map(s)
    const ok = is(a, ['TOP[Ranger|Filter|add]', 'FOLD:▾ 142 · 61 people', 'f']) && st(b) === 'FOLD:▸ 142 · 61 people ; FOLD:▾ 150 · 1 person' && st(c) === 'FOLD:▾ 142 · 61 people ; FOLD:▾ 150 · 1 person' && st(d) === before4
    row('U11 folds come back as he left them', ok ? 'PASS' : 'FAIL', `1 ${C(a)} | 2 ${st(b)} | 3 folded in search ${st(c0)} -> cleared ${st(c)} | 4 ${st(d)}`, [await pShot(s, 'U11-4-after', { maxH: 300 })])
    row('U11 errors', s.errs.length ? 'FAIL' : 'PASS', J(s.errs))
  } finally { await done(s) }
}

/* ---------------- U12 ---------------- */
if (want('u12')) {
  const s = await world('world.json')
  try {
    await foldTap(s, 142)
    await filterOpen(s); await hit(s, '#accFilterPanel [data-ftick="seat:Pilots"]', 300)
    const stay = await vis(s, '#accFilterPanel').count(); const fb = await FB(s)
    const kept = []
    await hit(s, '#accFilter', 300); kept.push(J(await ticks(s)))
    await hit(s, '#accFilter', 300); await s.page.mouse.click(300, 650); await sleep(300); kept.push(J(await ticks(s)))
    await hit(s, '#accFilter', 300); await s.page.keyboard.press('Escape'); await sleep(300); kept.push(J(await ticks(s)) + ' open ' + (await vis(s, '#accFilterPanel').count()))
    let m = await map(s)
    row('U12.1 Pilots: panel stays, Filter · 1, Showing 6 of 11 under People · 10; closes 3 ways keeping ticks', stay && fb === 'Filter · 1*' && has(m, /^SHOWING:Showing 6 of 11 · Clear$/) && kept.every(k => k.startsWith('["seat:Pilots"]')) ? 'PASS' : 'FAIL', `panel ${stay}; ${fb}; kept ${J(kept)}; ${C(m).slice(0, 160)}`, await pShot(s, 'U12-1-pilots', { maxH: 400 }))
    await find(s, 'Ranger'); m = await map(s)
    row('U12.2 Pilots + "Ranger"', is(m, ['TOP[Ranger|Filter · 1*|add]', 'FOLD:▾ 142 · 61 people', 'f']) && J(fRows(m)) === J(['Ranger']) ? 'PASS' : 'FAIL', C(m), await pShot(s, 'U12-2-pilots-ranger', { from: 'bar' }))
    await tick(s, 'seat', 'Pilots'); m = await map(s)
    row('U12.3 untick with "Ranger"', is(m, ['TOP[Ranger|Filter|add]', 'FOLD:▾ 142 · 61 people', 'f']) ? 'PASS' : 'FAIL', C(m))
    await tick(s, 'seat', 'WSOs'); m = await map(s)
    row('U12.4 WSOs + "Ranger": Nobody matches alone', is(m, ['TOP[Ranger|Filter · 1*|add]', 'NOMATCH']) ? 'PASS' : 'FAIL', C(m), await pShot(s, 'U12-4-wsos-ranger'))
    await tick(s, 'seat', 'WSOs'); await tick(s, 'seat', 'Pilots'); await clearFind(s); m = await map(s)
    const sh5 = m.toks.find(k => k.startsWith('SHOWING'))
    await hit(s, '#accShowingClear', 400); const t5 = await ticks(s); const f5 = await s.page.inputValue('#accFind')
    row('U12.5 Pilots, search cleared: Showing returns; its Clear drops ticks only', sh5 === 'SHOWING:Showing 6 of 11 · Clear' && !t5.length && f5 === '' ? 'PASS' : 'FAIL', `${sh5}; ticks after ${J(t5)}; search "${f5}"`)
    await tick(s, 'seat', 'Pilots'); await find(s, 'Osprey'); m = await map(s); const p6 = await pShot(s, 'U12-6-pilots-osprey')
    const sh6 = m.toks.find(k => k.startsWith('SHOWING'))
    await hit(s, '#accShowingClear', 400); const m6b = await map(s)
    row('U12.6 Pilots + Osprey: Showing line RECORD; its Clear keeps the search', is(m, ['TOP[Osprey|Filter · 1*|add]', 'HEAD:People · 10', sh6, 'COLS', 'p']) && !(await ticks(s)).length && J(pRows(m6b)) === J(['Osprey']) && m6b.find === 'Osprey' ? 'PASS' : 'FAIL',
      `${C(m)} — RECORD figures "${sh6}" | after Clear ${C(m6b)}`, p6)
    await clearFind(s); await tick(s, 'seat', 'Personnel'); m = await map(s)
    row('U12.7 Personnel, no search', is(m, ['TOP[|Filter · 1*|add]', 'WAITING', 'NOWAIT', 'RULE', 'HEAD:People · 10', 'SHOWING:Showing 0 of 11 · Clear', 'COLS', 'NOMATCH(in-list)', 'RULE', 'FOLD:▾ 142 · 61 people', 'f', 'FOLD:▸ 150 · 1 person']) && J(fRows(m)) === J(['Cotter', 'Ratchet', 'Widget']) ? 'PASS' : 'FAIL', C(m), await pShot(s, 'U12-7-personnel', { maxH: 600 }))
    const m7 = C(m)
    await find(s, 'zzqq'); const a8 = await map(s); await find(s, 'Ranger'); const b8 = await map(s)
    await filterOpen(s); await hit(s, '#accFilterClear', 300); await filterClose(s); const c8 = await map(s)
    await tick(s, 'seat', 'Personnel'); await clearFind(s); const d8 = await map(s)
    row('U12.8 Personnel + zzqq / Ranger; Clear all keeps the search; back to step 7', is(a8, ['TOP[zzqq|Filter · 1*|add]', 'NOMATCH']) && is(b8, ['TOP[Ranger|Filter · 1*|add]', 'NOMATCH']) && J(fRows(c8)) === J(['Ranger']) && c8.find === 'Ranger' && C(d8) === m7 ? 'PASS' : 'FAIL',
      `${C(a8)} | ${C(b8)} | Clear all: ${C(c8)} | back: same ${C(d8) === m7}`, await pShot(s, 'U12-8-personnel-ranger-cleared'))
    await clearTicks(s)
    await tick(s, 'seat', 'Pilots'); await tick(s, 'seat', 'WSOs'); const u = await map(s); const fbu = await FB(s)
    await tick(s, 'cat', 'B'); const v = await map(s); const fbv = await FB(s)
    await tick(s, 'role', 'member'); const x = await map(s); const fbx = await FB(s)
    await foldTap(s, 142).catch(() => {})
    row('U12.9 several Seat ticks add up; Seat+CAT+Role each apply; button counts ticks', u.toks.find(k => k.startsWith('SHOWING'))?.includes('11 of 11') && fbu === 'Filter · 2*' && fbv === 'Filter · 3*' && fbx === 'Filter · 4*' ? 'PASS' : 'FAIL',
      `Pilots+WSOs: ${u.toks.find(k => k.startsWith('SHOWING'))} ${fbu} | +CAT B: ${v.toks.find(k => k.startsWith('SHOWING'))} p ${J(pRows(v))} ${fbv} | +Member: ${x.toks.find(k => k.startsWith('SHOWING'))} p ${J(pRows(x))} ${fbx}`, await pShot(s, 'U12-9-seat-cat-role', { maxH: 500 }))
    row('U12 errors', s.errs.length ? 'FAIL' : 'PASS', J(s.errs))
  } finally { await done(s) }
}

/* ---------------- U13 ---------------- */
if (want('u13')) {
  const s = await world('wait.json')
  try {
    let m = await map(s)
    const reqs = await s.page.evaluate(() => [...document.querySelectorAll('#admWaiting .acc-row.req')].map(r => ({ t: r.querySelector('.acc-main').textContent.replace(/\s+/g, ' ').trim(), btns: [...r.querySelectorAll('button')].map(b => b.textContent.trim()) })))
    row('U13.1 both requests whole with Give access and Refuse', reqs.length === 2 && reqs.every(r => J(r.btns) === J(['Give access', 'Refuse'])) && /^TOP\[\|Filter\|add\] \/ WAITING \/ REQ:nova@mail \/ REQ:blaze@mail \/ RULE \/ HEAD:People · 10/.test(C(m)) ? 'PASS' : 'FAIL', J(reqs), await pShot(s, 'U13-1-requests', { maxH: 330 }))
    const W2 = ['WAITING', 'REQ:nova@mail', 'REQ:blaze@mail', 'RULE', 'NOMATCH']
    const r3 = {}
    for (const q of ['zzqq', 'Nova', 'nova@mail', 'Blaze']) { await find(s, q); m = await map(s); r3[q] = is(m, [`TOP[${q}|Filter|add]`, ...W2]) ? 'ok' : C(m); if (q === 'zzqq') var pz = await pShot(s, 'U13-2-zzqq', { from: 'bar' }); if (q === 'Nova') var pn = await pShot(s, 'U13-3-nova') }
    row('U13.2-3 zzqq / Nova / nova@mail / Blaze: requests whole, a rule, Nobody matches', Object.values(r3).every(v => v === 'ok') ? 'PASS' : 'FAIL', J(r3), [pz, pn])
    await find(s, 'Osprey'); m = await map(s)
    row('U13.4 Osprey', is(m, ['TOP[Osprey|Filter|add]', 'WAITING', 'REQ:nova@mail', 'REQ:blaze@mail', 'RULE', 'HEAD:People · 10', 'COLS', 'p']) ? 'PASS' : 'FAIL', C(m), await pShot(s, 'U13-4-osprey'))
    await find(s, 'Ranger'); m = await map(s)
    row('U13.5 Ranger: one rule', is(m, ['TOP[Ranger|Filter|add]', 'WAITING', 'REQ:nova@mail', 'REQ:blaze@mail', 'RULE', 'FOLD:▾ 142 · 61 people', 'f']) ? 'PASS' : 'FAIL', C(m), await pShot(s, 'U13-5-ranger'))
    await tick(s, 'seat', 'WSOs'); const a = await map(s); await tick(s, 'seat', 'WSOs'); await tick(s, 'seat', 'Personnel'); const b = await map(s)
    row('U13.6 WSOs / Personnel never filter a request', [a, b].every(x => has(x, /^REQ:nova@mail$/) && has(x, /^REQ:blaze@mail$/)) ? 'PASS' : 'FAIL', `${C(a)} | ${C(b)}`)
    await clearTicks(s); await clearFind(s); m = await map(s)
    row('U13.7 cleared', /^TOP\[\|Filter\|add\] \/ WAITING \/ REQ:nova@mail \/ REQ:blaze@mail \/ RULE \/ HEAD:People · 10 \/ COLS \/ p\[.*\] \/ RULE \/ FOLD:▸ 142 · 61 people \/ FOLD:▸ 150 · 1 person$/.test(C(m)) ? 'PASS' : 'FAIL', C(m))
    row('U13 errors', s.errs.length ? 'FAIL' : 'PASS', J(s.errs))
  } finally { await done(s) }
}
await closeAll()
