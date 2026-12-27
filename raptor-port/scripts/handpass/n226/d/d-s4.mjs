// d-s4 v1 (chat 226, walker D) - U14..U19: Give access / Refuse while searching, the Archived fold while searching, a tick
// that hides the archived man, one Archived choice across squadrons, "+ Add a person" open while searching, everything at
// once. Worlds: world.json, wait.json, arch.json, both.json (d-world's presses).
// node scripts/handpass/n226/d/d-s4.mjs [ONLY=u14,...]   (from raptor-port/)
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { mk, done, closeAll, signIn, signOut, as, users, pick, hit, vis, sleep, say, J, map, compact, rowsIn, has, find, clearFind,
  filterOpen, filterClose, tick, clearTicks, rowTap, foldTap, archTap, openRow, pShot, shot, shotEl, waitNote, noteNow, pickDate, barSq, badge, focusNow, row, want, TMP, URL_ } from './d-lib.mjs'
say('d-s4 v1')
const W = f => JSON.parse(readFileSync(resolve(TMP, f), 'utf8'))
const C = m => compact(m)
const seq = m => m.toks.map(k => k.replace(/^([pfa]):.*/, '$1')).filter((k, i, a) => !(/^[pfa]$/.test(k) && a[i - 1] === k))
const is = (m, arr) => J(seq(m)) === J(arr)
async function world(f, who = 'kestrel') { const s = await mk({ state: W(f) }); await signIn(s, who); await users(s); return s }
import { selLabel, vals, ADDIDS, addPerson, delWhole, archWhole, delArchived } from './d-ops.mjs'

/* ---------------- U14 ---------------- */
if (want('u14')) {
  const s = await world('wait.json')
  try {
    const GIDS = ['apvModeRoster', 'apvModeNew', 'apvCs', 'apvIni', 'apvSeat', 'apvCat', 'apvPid', 'apvPostIn', 'apvRole', 'apvGo']
    const gv = async () => { const v = await vals(s, GIDS); v.mode = await s.page.evaluate(() => document.querySelector('#apvModeNew')?.getAttribute('aria-pressed') === 'true' ? 'new' : document.querySelector('#apvModeRoster')?.getAttribute('aria-pressed') === 'true' ? 'roster' : null); return v }
    await hit(s, '#admWaiting [data-approve]:first-of-type', 500)
    const g0 = await gv(); const p1 = await pShot(s, 'U14-1a-give-nova', { maxH: 700 })
    if (g0.mode !== 'new') await hit(s, '#apvModeNew', 300)
    await vis(s, '#apvIni').first().fill('NX'); await sleep(200)
    await hit(s, '#apvModeRoster', 300); const gr = await gv()
    let rosterPick = null
    if (await vis(s, '#apvPid').count()) { const o = await s.page.evaluate(() => [...document.querySelector('#apvPid').options].map(o => o.value).filter(Boolean)); if (o.length) { await vis(s, '#apvPid').first().selectOption(o[1] || o[0]); rosterPick = o[1] || o[0] } }
    await hit(s, '#apvModeNew', 300); const gn = await gv()
    await hit(s, '#apvModeRoster', 300); const gr2 = await gv()
    await hit(s, '#apvModeNew', 300)
    row('U14.1 Give access on Nova: New person fields; each mode keeps its choices', g0.apvCs === 'Nova' && gn.apvIni === 'NX' && (!rosterPick || gr2.apvPid === rosterPick) ? 'PASS' : 'FAIL', `opened ${J(g0)}; roster ${J(gr)}; back to new ${J(gn)}; roster again ${J(gr2)}`, p1)
    const before = await gv()
    await find(s, 'zzqq'); const m2 = await map(s); const after = await gv()
    row('U14.2 "zzqq": the opened request and its typing kept; rule; Nobody matches', J(before) === J(after) && is(m2, ['TOP[zzqq|Filter|add]', 'WAITING', 'REQ:nova@mail(form)', 'REQ:blaze@mail', 'RULE', 'NOMATCH']) ? 'PASS' : 'FAIL', `${C(m2)} | kept ${J(before) === J(after)}`, await pShot(s, 'U14-2-zzqq-give-open', { maxH: 800 }))
    await hit(s, '#apvCancel', 300); await hit(s, '#admWaiting [data-approve]:first-of-type', 400); const g3 = await gv()
    row('U14.3 Cancel and reopen: afresh', g3.apvIni === 'NV' && g3.mode === g0.mode ? 'PASS' : 'FAIL', J(g3))
    await hit(s, vis(s, '#admWaiting .acc-row.req').filter({ hasText: 'blaze@mail' }).locator('[data-approve]').first(), 400)
    const forms = await s.page.evaluate(() => [...document.querySelectorAll('#admWaiting .acc-row.req')].map(r => r.querySelector('.acc-name').textContent + ':' + (r.querySelector('#apvGo') ? 'form' : [...r.querySelectorAll('button')].map(b => b.textContent).join('/'))))
    row('U14.4 Nova\'s then Blaze\'s: only Blaze\'s open', J(forms) === J(['nova@mail:Give access/Refuse', 'blaze@mail:form']) ? 'PASS' : 'FAIL', J(forms), await pShot(s, 'U14-4-blaze-open', { maxH: 700 }))
    await hit(s, '#apvCancel', 300)
    await clearFind(s); await find(s, 'Nova')
    await hit(s, '#admWaiting [data-approve]:first-of-type', 400)
    if ((await gv()).mode !== 'new') await hit(s, '#apvModeNew', 300)
    const g5 = await gv()
    await hit(s, '#apvGo', 150); const n5 = await waitNote(s); await sleep(500)
    const m5 = await map(s)
    row('U14.5 Give access as a new person while "Nova" typed', /Nova added — nova@mail can sign in now/.test(n5) && is(m5, ['TOP[Nova|Filter|add]', 'WAITING', 'REQ:blaze@mail', 'RULE', 'HEAD:People · 11', 'COLS', 'p']) && J(rowsIn(m5, 'p')) === J(['Nova']) ? 'PASS' : 'FAIL', `form ${J(g5)}; note "${n5}"; ${C(m5)}`, await pShot(s, 'U14-5-nova-added', { from: 'bar' }))
    await hit(s, '#admWaiting [data-decline]', 200); const n6 = await waitNote(s); await sleep(500); const m6 = await map(s)
    row('U14.6 Refuse Blaze with "Nova" typed: Waiting and its rule go', is(m6, ['TOP[Nova|Filter|add]', 'HEAD:People · 11', 'COLS', 'p']) ? 'PASS' : 'FAIL', `note "${n6}"; ${C(m6)}`, await pShot(s, 'U14-6-blaze-refused', { from: 'bar' }))
    await clearFind(s); const m7 = await map(s)
    row('U14.7 cleared: Waiting with "Nobody is waiting" back', /^TOP\[\|Filter\|add\] \/ WAITING \/ NOWAIT \/ RULE \/ HEAD:People · 11/.test(C(m7)) ? 'PASS' : 'FAIL', C(m7))
    await signOut(s); await signIn(s, 'nova@mail', 'n1'); const nv = { bar: await barSq(s), badge: await badge(s) }
    await signOut(s).catch(async () => { await s.page.goto(URL_) })
    await signIn(s, 'blaze@mail', 'b1'); const bz = await s.page.evaluate(() => document.body.innerText.replace(/\s+/g, ' ').trim().slice(0, 300)); const pbz = await shot(s, 'U14-8-blaze-signin', { x: 300, y: 0, w: 936, h: 600 })
    row('U14.8 Nova signs in to 149', nv.bar === '149' && /Nova/.test(nv.badge || '') ? 'PASS' : 'FAIL', J(nv))
    row('U14.8 RECORD what Blaze sees', 'RECORD', bz, pbz)
    await s.page.goto(URL_); await s.page.waitForTimeout(800)
    if (!(await vis(s, '#luser').count())) { const o = vis(s, '#accOut'); if (await o.count()) await o.first().click(); await s.page.waitForSelector('#luser') }
    await signIn(s, 'kestrel'); await users(s)
    const d = await delWhole(s, 'Nova'); const m9 = await map(s)
    row('U14.9 Kestrel deletes Nova', /Nova deleted/.test(d.note) && has(m9, /^HEAD:People · 10$/) ? 'PASS' : 'FAIL', `${J(d)}; ${C(m9).slice(0, 120)}`)
    row('U14 errors', s.errs.length ? 'FAIL' : 'PASS', J(s.errs))
  } finally { await done(s) }
}

/* ---------------- U15 ---------------- */
if (want('u15')) {
  const s = await world('arch.json')
  try {
    const A = m => m.toks.find(k => k.startsWith('ARCH')) || '-'
    let m = await map(s); const r = []
    r.push(['1 no search closed', A(m) === 'ARCH:▸ Archived · 1', A(m)])
    await find(s, 'Osprey'); m = await map(s); const p2 = await pShot(s, 'U15-2-osprey')
    r.push(['2 Osprey no Archived', is(m, ['TOP[Osprey|Filter|add]', 'HEAD:People · 9', 'COLS', 'p']), C(m)])
    await find(s, 'Merlin'); m = await map(s); const p3 = await pShot(s, 'U15-3-merlin', { from: 'bar' })
    const line3 = await s.page.evaluate(() => document.querySelector('#accArchList .acc-row')?.textContent.replace(/\s+/g, ' ').trim())
    r.push(['3 Merlin: Archived open alone', is(m, ['TOP[Merlin|Filter|add]', 'ARCH:▾ Archived · 1', 'COLS', 'a']) && /Archived .* by Kestrel/.test(line3), C(m) + ' | ' + line3])
    await find(s, 'zzqq'); m = await map(s); const p4 = await pShot(s, 'U15-4-zzqq')
    r.push(['4 zzqq alone', is(m, ['TOP[zzqq|Filter|add]', 'NOMATCH']), C(m)])
    await find(s, 'rl'); m = await map(s); const p5 = await pShot(s, 'U15-5-rl')
    r.push(['5 rl', is(m, ['TOP[rl|Filter|add]', 'ARCH:▾ Archived · 1', 'COLS', 'a', 'RULE', 'FOLD:▾ 142 · 61 people', 'f']) && J(rowsIn(m, 'f')) === J(['Marlin']), C(m)])
    await clearFind(s); m = await map(s); r.push(['6 cleared closed', A(m) === 'ARCH:▸ Archived · 1', A(m)])
    await archTap(s); await find(s, 'Osprey'); const m7a = await map(s); await clearFind(s); m = await map(s)
    r.push(['7 open by hand, Osprey hides it, cleared still open', !has(m7a, /^ARCH/) && A(m) === 'ARCH:▾ Archived · 1', A(m7a) + ' -> ' + A(m)])
    await archTap(s); await find(s, 'Merlin'); const m8a = await map(s); await clearFind(s); m = await map(s)
    r.push(['8 folded, Merlin opens, cleared folded', A(m8a) === 'ARCH:▾ Archived · 1' && A(m) === 'ARCH:▸ Archived · 1', A(m8a) + ' -> ' + A(m)])
    await find(s, 'Merlin'); await archTap(s); const m9 = await map(s); const p9 = await pShot(s, 'U15-9-merlin-folded'); await find(s, 'Merli'); const m9b = await map(s)
    r.push(['9 folded during search stays, no Nobody matches; Merli reopens', is(m9, ['TOP[Merlin|Filter|add]', 'ARCH:▸ Archived · 1']) && A(m9b) === 'ARCH:▾ Archived · 1', C(m9) + ' | ' + C(m9b)])
    await clearFind(s); await archTap(s); await find(s, 'Merlin'); await archTap(s); const m10a = await map(s); await clearFind(s); m = await map(s)
    r.push(['10 open by hand, folded during search, cleared open', A(m10a) === 'ARCH:▸ Archived · 1' && A(m) === 'ARCH:▾ Archived · 1', A(m10a) + ' -> ' + A(m)])
    for (const [id, ok, saw] of r) row('U15.' + id, ok ? 'PASS' : 'FAIL', saw)
    row('U15 pictures', 'PASS', 'see pictures', [p2, p3, p4, p5, p9])
    row('U15 errors', s.errs.length ? 'FAIL' : 'PASS', J(s.errs))
  } finally { await done(s) }
}

/* ---------------- U16 ---------------- */
if (want('u16')) {
  const s = await world('arch.json')
  try {
    const A = m => m.toks.find(k => k.startsWith('ARCH')) || '-'
    await tick(s, 'seat', 'WSOs'); const m1 = await map(s)
    await find(s, 'Merlin'); const m2 = await map(s); const p2 = await pShot(s, 'U16-2-wsos-merlin')
    await tick(s, 'seat', 'WSOs'); const m3 = await map(s)
    await clearFind(s); await tick(s, 'seat', 'Pilots'); const m4 = await map(s)
    row('U16.1-4 a tick that hides the archived man', A(m1) === '-' && is(m2, ['TOP[Merlin|Filter · 1*|add]', 'NOMATCH']) && is(m3, ['TOP[Merlin|Filter|add]', 'ARCH:▾ Archived · 1', 'COLS', 'a']) && A(m4) === 'ARCH:▸ Archived · 1' ? 'PASS' : 'FAIL',
      `WSOs: ${A(m1)} | +Merlin ${C(m2)} | untick ${C(m3)} | Pilots no search ${A(m4)}`, [p2])
    await clearTicks(s)
    const n = await addPerson(s, { cs: 'Walkwso', ini: 'WW', seat: /^WSO/ }); await hit(s, '#accAddCancel', 300).catch(() => {})
    const na = await archWhole(s, 'Walkwso'); const m5 = await map(s)
    await find(s, 'Merlin'); const m6 = await map(s); const p6 = await pShot(s, 'U16-5-archived2-merlin')
    await clearFind(s); await tick(s, 'seat', 'WSOs'); const m7 = await map(s); await clearTicks(s)
    row('U16.5 Archived count whole (2) under "Merlin"; WSOs no search 1', A(m5) === 'ARCH:▸ Archived · 2' && A(m6) === 'ARCH:▾ Archived · 2' && J(rowsIn(m6, 'a')) === J(['Merlin']) && /Archived · 1/.test(A(m7)) ? 'PASS' : 'FAIL',
      `add "${n}", archive "${na}"; ${A(m5)} | Merlin ${C(m6)} | WSOs ${A(m7)} ${J(rowsIn(m7, 'a'))}`, p6)
    const d = await delArchived(s, 'Walkwso'); const m8 = await map(s)
    row('U16 clean up Walkwso deleted', /Walkwso deleted/.test(d.note) && /Archived · 1/.test(A(m8)) ? 'PASS' : 'FAIL', J(d) + ' ' + A(m8))
    row('U16 errors', s.errs.length ? 'FAIL' : 'PASS', J(s.errs))
  } finally { await done(s) }
}

/* ---------------- U17 ---------------- */
if (want('u17')) {
  const s = await world('arch.json', 'saber')
  try {
    const A = m => m.toks.find(k => k.startsWith('ARCH')) || '-'
    await pick(s, 142); await users(s)
    const na = await addPerson(s, { cs: 'Walk142', ini: 'WK', seat: /^Pilot/ }); await hit(s, '#accAddCancel', 300).catch(() => {})
    const nr = await archWhole(s, 'Walk142')
    await pick(s, 149); await users(s); await archTap(s); const m149 = await map(s)
    await pick(s, 142); await users(s); const m142 = await map(s); const p1 = await pShot(s, 'U17-1-142-after-149-open', { maxH: 260, from: 'bar' }).catch(() => null)
    const sh1 = await (async () => { const sy = await s.page.evaluate(() => { const e = document.querySelector('#accArchToggle'); e.scrollIntoView({ block: 'center' }); return 0 }); await sleep(200); return shotEl(s, 'U17-1b-142-archived-line', '#accArchived', 10) })()
    row('U17.1 RECORD one Archived choice across squadrons', 'RECORD', `added "${na}", archived "${nr}"; 149 opened: ${A(m149)}; picked 142 (never opened there): ${A(m142)} rows ${J(rowsIn(m142, 'a'))}`, [p1, sh1])
    await pick(s, 149); await users(s); await find(s, 'Merlin'); const mm = await map(s)
    await pick(s, 142); await users(s); const k = await map(s); const p2 = await pShot(s, 'U17-2-142-after-merlin-search', { from: 'bar' })
    const kept = k.find === 'Merlin'
    row('U17.2 RECORD search kept across the pick; 149\'s archived man never on 142', kept ? (is(k, ['TOP[Merlin|Filter|add]', 'NOMATCH']) ? 'RECORD' : 'FAIL') : 'RECORD', `on 149 ${C(mm)} | after pick 142: search kept ${kept}: ${C(k)}`, p2)
    await clearFind(s)
    const d = await delArchived(s, 'Walk142')
    row('U17.3 clean up Walk142', /Walk142 deleted/.test(d.note) ? 'PASS' : 'FAIL', J(d))
    row('U17 errors', s.errs.length ? 'FAIL' : 'PASS', J(s.errs))
  } finally { await done(s) }
}

/* ---------------- U18 ---------------- */
if (want('u18')) {
  let s = await world('world.json')
  try {
    await hit(s, '#accAddOpen', 500)
    const opener = await vis(s, '#accAddOpen').count()
    await vis(s, '#accAddCs').first().fill('Viper'); await vis(s, '#accAddIni').first().fill('VP')
    await selLabel(s, '#accAddSeat', /^Pilot/); await vis(s, '#accAddCat').first().selectOption('C')
    await vis(s, '#accAddName').first().fill('viper@mail'); await sleep(200); await selLabel(s, '#accAddRole', /^Member/)
    const dt = await pickDate(s, '#accAddPostIn')
    const v1 = await vals(s, ADDIDS)
    row('U18.1 form open, opener gone, filled', !opener ? 'PASS' : 'FAIL', `opener ${opener}; ${J(v1)}`, await pShot(s, 'U18-1-form-filled', { maxH: 500 }))
    await find(s, 'Viper'); let m = await map(s); const v2 = await vals(s, ADDIDS)
    row('U18.2 "Viper": form whole, its rule, Nobody matches', is(m, ['TOP[Viper|Filter|noadd]', 'ADDFORM', 'RULE', 'NOMATCH']) && J(v2) === J(v1) ? 'PASS' : 'FAIL', C(m), await pShot(s, 'U18-2-viper', { from: 'bar' }))
    await find(s, 'Osprey'); m = await map(s)
    row('U18.3 "Osprey"', is(m, ['TOP[Osprey|Filter|noadd]', 'ADDFORM', 'RULE', 'HEAD:People · 10', 'COLS', 'p']) ? 'PASS' : 'FAIL', C(m), await pShot(s, 'U18-3-osprey'))
    await find(s, 'Ranger'); m = await map(s)
    row('U18.4 "Ranger": one rule', is(m, ['TOP[Ranger|Filter|noadd]', 'ADDFORM', 'RULE', 'FOLD:▾ 142 · 61 people', 'f']) ? 'PASS' : 'FAIL', C(m), await pShot(s, 'U18-4-ranger'))
    await clearFind(s); m = await map(s); const v5 = await vals(s, ADDIDS)
    row('U18.5 cleared: whole page under the form, fields kept', /^TOP\[\|Filter\|noadd\] \/ ADDFORM \/ RULE \/ WAITING \/ NOWAIT \/ RULE \/ HEAD:People · 10/.test(C(m)) && J(v5) === J(v1) ? 'PASS' : 'FAIL', `${C(m)} | kept ${J(v5) === J(v1)}`)
    await vis(s, '#accAddName').first().fill(''); await sleep(300); const v7a = await vals(s, ADDIDS)
    await vis(s, '#accAddName').first().fill('viper@mail'); await sleep(300); const v7b = await vals(s, ADDIDS)
    row('U18.7 empty sign-in: Role gone, "Add person"; back: Role, "Add person and sign-in"', v7a.accAddRole === null && v7a.accAdd === 'Add person' && v7b.accAddRole !== null && v7b.accAdd === 'Add person and sign-in' ? 'PASS' : 'FAIL', `${J(v7a)} | ${J(v7b)}`)
    await selLabel(s, '#accAddSeat', /personnel/i); const v8 = await vals(s, ADDIDS); const catTxt = await s.page.evaluate(() => document.querySelector('#accAddCat').selectedOptions[0]?.textContent)
    const p8 = await shotEl(s, 'U18-8-personnel-cat', '#accAddBlock', 6)
    await selLabel(s, '#accAddSeat', /^Pilot/); await vis(s, '#accAddCat').first().selectOption('C')
    row('U18.8 Personnel: CAT greyed "None — personnel"', /\|off$/.test(v8.accAddCat || '') && catTxt === 'None — personnel' ? 'PASS' : 'FAIL', `${J(v8)} cat "${catTxt}"`, p8)
    if (!(await s.page.evaluate(() => document.querySelector('#accAddRole')?.value))) await selLabel(s, '#accAddRole', /^Member/)
    await find(s, 'Viper'); const vpre = await vals(s, ADDIDS)
    await hit(s, '#accAdd', 150); const n9 = await waitNote(s); await sleep(600); m = await map(s); const v9 = await vals(s, ADDIDS)
    const formOpen = await vis(s, '#accAddBlock').count()
    row('U18.9 add while "Viper" typed', /Viper added — viper@mail can sign in now/.test(n9) && has(m, /^HEAD:People · 11$/) && J(rowsIn(m, 'p')) === J(['Viper']) && !has(m, /NOMATCH/) && m.find === 'Viper' ? 'PASS' : 'FAIL', `before ${J(vpre)}; note "${n9}"; ${C(m)}`, await pShot(s, 'U18-9-viper-added', { from: 'bar' }))
    row('U18.9 C1 RECORD the form after the add', 'RECORD', `form ${formOpen ? 'OPEN' : 'CLOSED'}; fields ${J(v9)}`)
    await clearFind(s); if (await vis(s, '#accAddCancel').count()) await hit(s, '#accAddCancel', 300)
    for (const how of ['Cancel', 'Escape']) {
      await hit(s, '#accAddOpen', 400); await vis(s, '#accAddCs').first().fill('Walkx'); await find(s, 'zzqq')
      if (how === 'Cancel') await hit(s, '#accAddCancel', 400); else { await vis(s, '#accAddCs').first().click(); await s.page.keyboard.press('Escape'); await sleep(400) }
      const mm = await map(s); const pic = await pShot(s, `U18-10-${how}`, { from: 'bar' })
      await clearFind(s); await hit(s, '#accAddOpen', 400); const fresh = await vals(s, ADDIDS); const today = await s.page.evaluate(() => document.querySelector('#accAddPostIn')?.textContent.replace(/\s+/g, ' ').trim())
      await hit(s, '#accAddCancel', 300)
      row(`U18.10 ${how} closes the form under "zzqq"; reopens blank with today`, is(mm, ['TOP[zzqq|Filter|add]', 'NOMATCH']) && fresh.accAddCs === '' && /Tue 1 Dec 26/.test(today) ? 'PASS' : 'FAIL', `${C(mm)} | reopened ${J(fresh)} date "${today}"`, pic)
    }
    const d = await (async () => { await find(s, 'Viper'); const r = await delWhole(s, 'Viper'); await clearFind(s); return r })()
    row('U18.12 clean up Viper', /Viper deleted/.test(d.note) ? 'PASS' : 'FAIL', J(d))
    /* 11: Hunter on 149 */
    await as(s, 'hunter'); await pick(s, 149); await users(s); await hit(s, '#accAddOpen', 400); await vis(s, '#accAddName').first().fill('walkh@mail'); await sleep(300)
    const role = await s.page.evaluate(() => ({ opts: [...document.querySelector('#accAddRole').options].map(o => o.textContent + (o.disabled ? '|off' : '')), note: document.querySelector('#accAddRoleNote')?.textContent.replace(/\s+/g, ' ').trim() }))
    const p11 = await shotEl(s, 'U18-11-hunter-role-note', '#accAddBlock', 6)
    await hit(s, '#accAddCancel', 300)
    row('U18.11 Hunter on 149: Admin cannot be chosen; RECORD the grey sentence', role.opts.includes('Admin|off') ? 'PASS' : 'FAIL', J(role), p11)
    row('U18 errors (world)', s.errs.length ? 'FAIL' : 'PASS', J(s.errs))
  } finally { await done(s) }
  s = await world('both.json')
  try {
    await hit(s, '#accAddOpen', 400); await vis(s, '#accAddCs').first().fill('Viper')
    const r = {}
    for (const q of ['Viper', 'Osprey', 'Merlin', 'Ranger']) { await find(s, q); r[q] = C(await map(s)) }
    const p6 = await pShot(s, 'U18-6-both-ranger', { from: 'bar' })
    const ok = Object.values(r).every(x => /^TOP\[\w+\|Filter\|noadd\] \/ ADDFORM \/ RULE \/ WAITING \/ REQ:nova@mail \/ REQ:blaze@mail \/ RULE \/ /.test(x)) && /RULE \/ NOMATCH$/.test(r.Viper) && /RULE \/ ARCH:▾ Archived · 1 \/ COLS \/ a\[Merlin\]$/.test(r.Merlin) && /RULE \/ FOLD:▾ 142 · 61 people \/ f\[Ranger\]$/.test(r.Ranger)
    row('U18.6 with two requests and Merlin archived: form, rule, Waiting, rule, the groups', ok ? 'PASS' : 'FAIL', J(r), p6)
    row('U18.6 errors', s.errs.length ? 'FAIL' : 'PASS', J(s.errs))
  } finally { await done(s) }
}

/* ---------------- U19 ---------------- */
if (want('u19')) {
  const s = await world('both.json')
  try {
    await hit(s, '#accAddOpen', 400); await vis(s, '#accAddCs').first().fill('Walkall'); await tick(s, 'seat', 'Pilots')
    const PRE = ['ADDFORM', 'RULE', 'WAITING', 'REQ:nova@mail', 'REQ:blaze@mail', 'RULE']
    await find(s, 'zzqq'); const a = await map(s); const pa = await pShot(s, 'U19-1-zzqq', { from: 'bar' })
    await find(s, 'Merlin'); const b = await map(s); const pb = await pShot(s, 'U19-2-merlin')
    await find(s, 'rl'); const c = await map(s)
    await tick(s, 'seat', 'Pilots'); const c2 = await map(s); const pc = await pShot(s, 'U19-3-rl-unticked')
    await clearFind(s); const d = await map(s); const cs = await s.page.inputValue('#accAddCs')
    row('U19.1 zzqq', is(a, ['TOP[zzqq|Filter · 1*|noadd]', ...PRE, 'NOMATCH']) ? 'PASS' : 'FAIL', C(a), pa)
    row('U19.2 Merlin: Archived, no People heading or Showing line', is(b, ['TOP[Merlin|Filter · 1*|noadd]', ...PRE, 'ARCH:▾ Archived · 1', 'COLS', 'a']) ? 'PASS' : 'FAIL', C(b), pb)
    row('U19.3 rl with Pilots: no 142 (Marlin a WSO); unticked: rule and 142 on Marlin', is(c, ['TOP[rl|Filter · 1*|noadd]', ...PRE, 'ARCH:▾ Archived · 1', 'COLS', 'a']) && is(c2, ['TOP[rl|Filter|noadd]', ...PRE, 'ARCH:▾ Archived · 1', 'COLS', 'a', 'RULE', 'FOLD:▾ 142 · 61 people', 'f']) ? 'PASS' : 'FAIL', `${C(c)} | ${C(c2)}`, pc)
    row('U19.4 cleared and unticked: everything back, typing kept, Archived closed', cs === 'Walkall' && /HEAD:People · 9 \/ COLS \/ p\[.*\] \/ ARCH:▸ Archived · 1 \/ RULE \/ FOLD:▸ 142 · 61 people \/ FOLD:▸ 150 · 1 person$/.test(C(d)) ? 'PASS' : 'FAIL', `cs "${cs}"; ${C(d)}`)
    row('U19 errors', s.errs.length ? 'FAIL' : 'PASS', J(s.errs))
  } finally { await done(s) }
}
await closeAll()
