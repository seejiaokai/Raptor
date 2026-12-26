// q-u46 - U46 on the phone: archive, rename, restore and delete - on each page (142 Hunter, 149 Kestrel, 150 Mako; a
// fresh copy of the base world each). Set-up: Walkone with a member sign-in added on the page.
// node scripts/handpass/n232/q/q-u46.mjs [idx]
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { world, signIn, signOut, users, pick, tap, sleep, say, FACT, lay, laySay, layShort, openRow, close, closeAll, TMP, shot, folder, row, dump, press, rowIn, noteNow, vis, addPerson, pickDate, curPage, nrm } from './q-lib.mjs'
say('q-u46 v1')
folder('U46')
const RUNS = [['ad9', 149], ['ad2', 142], ['mako', 150]]
const ONLY = process.argv[2] ? process.argv[2].split(',').map(Number) : null
const short = L => layShort({ items: L.items.filter(i => !(i.k === 'ROW' && (i.g === 'PEO' || i.g.startsWith('F')))) })
const ppl = L => L.items.find(i => i.k === 'HEAD' && /^People/.test(i.t))?.t
for (const [ri, [u, n]] of RUNS.entries()) {
  if (ONLY && !ONLY.includes(ri)) continue
  const tag = `${n}`
  const w = await world({ phone: true, state: JSON.parse(readFileSync(resolve(TMP, 'world.json'), 'utf8')) })
  const p = w.page
  const back = async () => { await signIn(w, u); if (u === 'ad2') await pick(w, n); await users(w) }
  try {
    await back()
    const h0 = ppl(await lay(w))
    const nAdd = await addPerson(w, { cs: 'Walkone', ini: 'WO', seat: 'Pilot', cat: 'C', name: 'wkone@mail', role: 'Member' })
    if (await p.locator('#accAddBlock').count()) await tap(w, '#accAddCancel', 500)
    let L = await lay(w); const me = L.items.find(i => i.k === 'ROW' && i.name === 'Walkone'); const pid = me.pid
    // 1 archive
    await tap(w, rowIn(pid, me.g), 800)
    await tap(w, '#accEdArchive', 900); if (await vis(w, '#dlgOk').count()) await tap(w, '#dlgOk', 900)
    const n1 = await noteNow(w); await sleep(2500)
    L = await lay(w)
    const archT = L.items.find(i => i.k === 'ARCH')?.t
    if ((await p.getAttribute('#accArchToggle', 'aria-expanded')) !== 'true') await tap(w, '#accArchToggle', 700)
    const a1 = await press(w, `#accArchList .acc-row[data-person="${pid}"] .acc-tap`, `U46-${tag}-1-archived-open`, 900)
    row(`U46 ${tag} step 1 archive`, (ppl(L) === h0 && /Archived · 1/.test(archT || '')) ? 'PASS' : 'CHECK', { note: n1, people: [h0, ppl(L)], arch: archT }, a1.slice(0, 2))
    // 2 rename Walkreturn, Save name
    await p.fill('#accArCs', 'Walkreturn'); await sleep(300)
    const a2 = await press(w, '#accArSave', `U46-${tag}-2-save-name`, 1000); const n2 = await noteNow(w)
    L = await lay(w)
    const r2 = L.items.find(i => i.pid === pid)
    row(`U46 ${tag} step 2 Save name, still archived`, (r2?.g === 'ARCH' && r2?.name === 'Walkreturn') ? 'PASS' : 'CHECK', { note: n2, row: r2 && { g: r2.g, name: r2.name, open: r2.open } }, a2.slice(0, 2))
    // 3 Walkback, post in ahead, Restore as Walkback
    if (!(await p.locator('#accArCs').count())) await tap(w, `#accArchList .acc-row[data-person="${pid}"] .acc-tap`, 800)
    await p.fill('#accArCs', 'Walkback'); await sleep(300)
    await pickDate(w, '#accArPostIn', '2026-12-14')
    const rb = (await p.locator('#accArRestore').textContent()).trim()
    const a3 = await press(w, '#accArRestore', `U46-${tag}-3-restore-as`, 1200)
    if (await vis(w, '#dlgOk').count()) await tap(w, '#dlgOk', 900)
    const n3 = await noteNow(w)
    L = await lay(w)
    const r3 = L.items.find(i => i.pid === pid)
    if (r3) await p.locator(rowIn(pid, r3.g)).scrollIntoViewIfNeeded()
    const a3b = await shot(w, `U46-${tag}-3-incoming`)
    row(`U46 ${tag} step 3 restored as Walkback, post in 14 Dec`, (r3?.g === 'IN' && r3?.name === 'Walkback' && !L.items.some(i => i.k === 'ARCH') && ppl(L) === h0) ? 'PASS' : 'CHECK', { button: rb, note: n3, row: r3 && { g: r3.g, name: r3.name, sub: r3.sub, tag: r3.tag }, people: ppl(L), page: short(L) }, [a3[0], a3[1], a3b])
    // his sign-in before the date
    await signOut(w)
    await p.fill('#luser', 'wkone@mail'); await p.fill('#lpass', 'walk1234'); await p.click('#loginForm button[type=submit]'); await sleep(2500)
    const cp = await curPage(w); const scr = nrm(await p.locator('body').innerText()).slice(0, 160)
    const a3c = await shot(w, `U46-${tag}-3-signin-before-date`)
    if (!(await p.locator('#luser:visible').count())) { w.user = 'x'; await signOut(w).catch(async () => { if (await p.locator('#accOut:visible').count()) await tap(w, '#accOut', 1200) }) }
    row(`U46 ${tag} step 3b his sign-in before the date; what his row says`, 'RECORD', { page: cp, screen: scr, rowTag: r3?.tag, rowSub: r3?.sub }, [a3b, a3c])
    // 4 delete once, Cancel; then two presses
    await back()
    L = await lay(w); const r4 = L.items.find(i => i.pid === pid)
    await tap(w, rowIn(pid, r4.g), 800)
    await tap(w, '#accEdDel', 500); const armed = (await p.locator('#accEdDel').textContent()).trim()
    await tap(w, '#accEdCancel', 500)
    const still = (await lay(w)).items.some(i => i.pid === pid)
    await tap(w, rowIn(pid, r4.g), 800)
    await tap(w, '#accEdDel', 500)
    const a4 = await press(w, '#accEdDel', `U46-${tag}-4-deleted`, 1200); const n4 = await noteNow(w)
    L = await lay(w)
    await signOut(w)
    await p.fill('#luser', 'wkone@mail'); await p.fill('#lpass', 'walk1234'); await p.click('#loginForm button[type=submit]'); await sleep(2500)
    const cp4 = await curPage(w); const scr4 = nrm(await p.locator('body').innerText()).slice(0, 160)
    const a4b = await shot(w, `U46-${tag}-4-signin-after-delete`)
    row(`U46 ${tag} step 4 delete`, (still && !L.items.some(i => i.pid === pid) && !L.items.some(i => i.k === 'GHEAD' && i.grp === 'incoming') && !L.items.some(i => i.k === 'ARCH')) ? 'PASS' : 'CHECK', { armedWords: armed, stillAfterCancel: still, note: n4, page: short(L), signInAfter: { page: cp4, screen: scr4 } }, [a4[0], a4[1], a4b])
    row(`U46 ${tag} step 5 receipts`, 'RECORD', { add: nAdd, archive: n1, saveName: n2, restore: n3, del: n4 }, [])
    say('ERRS', tag, JSON.stringify(w.errs))
  } catch (e) { say('RUN FAILED', tag, String(e).slice(0, 300)); await shot(w, `U46-${tag}-FAILED`) } finally { await close(w) }
}
dump('q-u46.json')
await closeAll()
