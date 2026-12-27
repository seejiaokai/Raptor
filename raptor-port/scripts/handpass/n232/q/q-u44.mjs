// q-u44 - U44 on the phone: add, give a sign-in, change, suspend and enable - on each page, by its own admin and again
// as Saber; each run a fresh copy of the base world. node scripts/handpass/n232/q/q-u44.mjs [runs]
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { world, signIn, signOut, users, pick, tap, sleep, say, FACT, lay, layShort, openRow, close, closeAll, TMP, shot, folder, row, dump, press, rowIn, noteNow, vis, curPage } from './q-lib.mjs'
say('q-u44 v1')
folder('U44')
const RUNS = [['ad2', 142], ['ad9', 149], ['mako', 150], ['ad', 142], ['ad', 149], ['ad', 150]]
const ONLY = process.argv[2] ? process.argv[2].split(',').map(Number) : null
const short = L => layShort({ items: L.items.filter(i => !(i.k === 'ROW' && (i.g === 'PEO' || i.g.startsWith('F')))) })
const pplHead = L => L.items.find(i => i.k === 'HEAD' && /^People/.test(i.t))?.t
for (const [ri, [u, n]] of RUNS.entries()) {
  if (ONLY && !ONLY.includes(ri)) continue
  const tag = `${u}-${n}`
  const w = await world({ phone: true, state: JSON.parse(readFileSync(resolve(TMP, 'world.json'), 'utf8')) })
  const p = w.page
  const dots = pid => p.evaluate(pid => ['signin', 'roster'].map(k => { const d = document.querySelector(`[data-testid="dot-${k}-${pid}"]`); return d ? d.getAttribute('aria-label') + ':' + (d.querySelector('i')?.className || '-') : null }), pid)
  try {
    await signIn(w, u)
    if (u === 'ad' || u === 'ad2') await pick(w, n)
    await users(w)
    let L = await lay(w); const h0 = pplHead(L), s0 = short(L)
    // 1 fill, Cancel, re-open
    const seatOf = async () => p.evaluate(() => [...document.querySelector('#accAddSeat').options].find(o => /^Pilot/i.test(o.textContent))?.value)
    await tap(w, '#accAddOpen', 700)
    await p.fill('#accAddCs', 'Walkone'); await p.fill('#accAddIni', 'WO'); await p.selectOption('#accAddSeat', await seatOf()); await sleep(200); await p.selectOption('#accAddCat', 'C').catch(() => {})
    await tap(w, '#accAddCancel', 600)
    await tap(w, '#accAddOpen', 700)
    const kept = await p.evaluate(() => ({ cs: document.querySelector('#accAddCs')?.value, ini: document.querySelector('#accAddIni')?.value, seat: document.querySelector('#accAddSeat')?.value, cat: document.querySelector('#accAddCat')?.value }))
    const k1 = await shot(w, `U44-${tag}-1-reopened-empty`)
    await p.fill('#accAddCs', 'Walkone'); await p.fill('#accAddIni', 'WO'); await p.selectOption('#accAddSeat', await seatOf()); await sleep(200); await p.selectOption('#accAddCat', 'C').catch(() => {})
    await tap(w, '#accAdd', 1200); const n1 = await noteNow(w)
    await tap(w, '#accAddCancel', 500).catch(() => {})
    L = await lay(w)
    const me = L.items.find(i => i.k === 'ROW' && i.name === 'Walkone')
    const d1 = me ? await dots(me.pid) : null
    if (me) await p.locator(rowIn(me.pid, me.g)).scrollIntoViewIfNeeded()
    const k1b = await shot(w, `U44-${tag}-1-added`)
    row(`U44 ${tag} step 1 add Walkone`, (!kept.cs && !kept.ini && me && pplHead(L) !== h0 && /no sign-in/.test(me.sub || '') && d1?.[0]?.startsWith('No sign-in') && /g$/.test(d1?.[1] || '')) ? 'PASS' : 'CHECK', { reopened: kept, note: n1, people: [h0, pplHead(L)], row: me?.sub, g: me?.g, dots: d1 }, [k1, k1b])
    const pid = me.pid
    // 2 open; What each role allows; give a sign-in
    await tap(w, rowIn(pid, me.g), 800)
    const sm = p.locator('#page-admin .acc-edit summary').filter({ visible: true }).first()
    let roles = null
    if (await sm.count()) { await tap(w, sm, 500); roles = await p.evaluate(() => { const d = [...document.querySelectorAll('#page-admin .acc-edit details')].find(e => e.open); return d ? d.innerText.replace(/\s+/g, ' ').slice(0, 160) : null }); await shot(w, `U44-${tag}-2-roles-open`); await tap(w, sm, 500) }
    const rolesClosed = await p.evaluate(() => ![...document.querySelectorAll('#page-admin .acc-edit details')].some(e => e.open))
    await p.fill('#accGiveName', 'wkone@mail'); await sleep(200)
    await p.selectOption('#accGiveRole', { label: 'Member' }).catch(() => {})
    const g2 = await press(w, '#accGive', `U44-${tag}-2-give`, 1000); const n2 = await noteNow(w)
    if (!(await openRow(w))) await tap(w, rowIn(pid, (await lay(w)).items.find(i => i.pid === pid).g), 800)
    const nm2 = await p.inputValue('#accEdName').catch(() => null)
    row(`U44 ${tag} step 2 What each role allows; Give sign-in`, (nm2 === 'wkone@mail' && rolesClosed && roles) ? 'PASS' : 'CHECK', { roles, rolesClosed, note: n2, reopenedName: nm2 }, g2.slice(0, 2))
    // 3 change, Cancel, re-open; change, Save
    await p.fill('#accEdName', 'wkone2@mail'); await tap(w, '#accEdCancel', 500)
    await tap(w, rowIn(pid, (await lay(w)).items.find(i => i.pid === pid).g), 800)
    const nm3 = await p.inputValue('#accEdName').catch(() => null)
    await p.fill('#accEdName', 'wkone3@mail'); await sleep(200)
    await tap(w, '#accEdSave', 1000); const n3 = await noteNow(w)
    await tap(w, rowIn(pid, (await lay(w)).items.find(i => i.pid === pid).g), 800)
    const nm3b = await p.inputValue('#accEdName').catch(() => null)
    const k3 = await shot(w, `U44-${tag}-3-saved-signin`)
    row(`U44 ${tag} step 3 change, Cancel; change, Save`, (nm3 === 'wkone@mail' && nm3b === 'wkone3@mail') ? 'PASS' : 'CHECK', { afterCancel: nm3, note: n3, afterSave: nm3b }, [k3])
    // 4 Suspend; sign in as him; Enable; sign in as him
    const c4a = short(await lay(w))
    await tap(w, '#accEdOnOff', 1000); const n4 = await noteNow(w)
    const c4b = short(await lay(w))
    await signOut(w)
    await p.fill('#luser', 'wkone3@mail'); await p.fill('#lpass', 'walk1234'); await p.click('#loginForm button[type=submit]'); await sleep(2500)
    const scr4 = nrmText(await p.locator('body').innerText()).slice(0, 220)
    const k4 = await shot(w, `U44-${tag}-4-suspended-signin`)
    if (!(await p.locator('#luser:visible').count())) { w.user = 'x'; await signOut(w).catch(async () => { if (await p.locator('#accOut:visible').count()) await tap(w, '#accOut', 1200) }) }
    await signIn(w, u); if (u === 'ad' || u === 'ad2') await pick(w, n); await users(w)
    await tap(w, rowIn(pid, (await lay(w)).items.find(i => i.pid === pid).g), 800)
    await tap(w, '#accEdOnOff', 1000); const n4b = await noteNow(w)
    const c4c = short(await lay(w))
    await signOut(w)
    await p.fill('#luser', 'wkone3@mail'); await p.fill('#lpass', 'walk1234'); await p.click('#loginForm button[type=submit]'); await sleep(2500)
    const cp = await curPage(w)
    const scr4b = nrmText(await p.locator('body').innerText()).slice(0, 160)
    const k4b = await shot(w, `U44-${tag}-4-enabled-signin`)
    if (!(await p.locator('#luser:visible').count())) { w.user = 'x'; await signOut(w).catch(() => {}) }
    row(`U44 ${tag} step 4 Suspend / Enable`, (c4a === c4b && c4b === c4c) ? 'PASS' : 'CHECK', { noteSuspend: n4, suspendedScreen: scr4, noteEnable: n4b, enabledPage: cp, enabledScreen: scr4b, groupsSame: c4a === c4b && c4b === c4c }, [k4, k4b])
    // 5 delete
    await signIn(w, u); if (u === 'ad' || u === 'ad2') await pick(w, n); await users(w)
    await tap(w, rowIn(pid, (await lay(w)).items.find(i => i.pid === pid).g), 800)
    await tap(w, '#accEdDel', 500); await tap(w, '#accEdDel', 1000)
    const n5 = await noteNow(w)
    L = await lay(w)
    row(`U44 ${tag} step 5 receipts; delete`, (!L.items.some(i => i.pid === pid) && pplHead(L) === h0 && short(L) === s0) ? 'PASS' : 'CHECK', { receipts: [n1, n2, n3, n4, n4b, n5], people: pplHead(L) }, [])
    say('ERRS', tag, JSON.stringify(w.errs))
  } catch (e) { say('RUN FAILED', tag, String(e).slice(0, 300)); await shot(w, `U44-${tag}-FAILED`) } finally { await close(w) }
}
function nrmText(s) { return String(s || '').replace(/\s+/g, ' ').trim() }
dump('q-u44.json')
await closeAll()
