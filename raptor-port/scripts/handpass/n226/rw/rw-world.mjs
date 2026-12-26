// rw-world v1 (chat 226, U4 re-walk) - the worlds, every step a press in the app (desktop Chromium at 125%), copied from
// n226/d/d-world.mjs:
//   world.json - Saber: "+ New squadron" 150 (first admin Kestrel); 150's "+ Add a person" Mako (Pilot, CAT B, sign-in
//                mako, Role Admin); Kestrel's access to 150 -> None; on 142 Hunter -> Plan 149 + View 150, Ranger ->
//                View 149 + View 150.
//   wait.json  - world + "Two requests" (nova@mail as Nova NV Pilot; blaze@mail as Blaze BZ WSO, each asking 149).
//   arch.json  - world + "Merlin archived" (Kestrel, Merlin's row, Archive).
//   arch2.json - arch + Osprey archived the same way (Kestrel, Osprey's row, Archive).
// MODE=d BUNDLE=<index-*.js> node scripts/handpass/n226/rw/rw-world.mjs   (from raptor-port/)
import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { mk, done, closeAll, signIn, signOut, adminCat, users, pick, hit, vis, sleep, say, J, map, compact, lineBtn, noteNow, TMP, URL_, W, pidOf, peopleRow, PHONE } from './rw-lib.mjs'
say('rw-world v1')
if (PHONE) throw new Error('rw-world builds on the desktop (MODE=d)')
async function waitNote(s, ms = 2500) { const t0 = Date.now(); let n = ''; while (Date.now() - t0 < ms) { n = await noteNow(s); if (n) return n; await sleep(100) } return n }
async function setLines(s, cs, want) {
  const pid = await pidOf(s, cs); await hit(s, peopleRow(pid), 600)
  for (const [num, v] of Object.entries(want)) {
    const b = s.page.locator(lineBtn(num, v)).first()
    if (!(await b.count())) { say('  no line', num, v, 'for', cs); continue }
    if ((await b.getAttribute('aria-pressed')) !== 'true') await hit(s, b, 300)
  }
  await hit(s, '#accEdSave', 300)
  say('  set', cs, J(want), 'note', await waitNote(s)); await sleep(600)
}
async function request(s, mail, pass, sqn, cs, ini, seat) {
  const p = s.page
  await p.goto(URL_); await p.waitForSelector('#luser')
  await p.fill('#luser', mail); await p.fill('#lpass', pass); await p.click('#loginForm button[type=submit]')
  await p.waitForSelector('#accForm', { timeout: 15000 })
  await p.selectOption('#accSqn', { label: sqn })
  await p.fill('#accCs', cs); await p.fill('#accIni', ini); await p.selectOption('#accSeat', { label: seat }); await sleep(200)
  const cats = await p.evaluate(() => [...document.querySelectorAll('#accCat option')].map(o => o.value).filter(v => v)); if (cats.length) await p.selectOption('#accCat', cats[0])
  await p.click('#accSend'); await sleep(900)
  const said = await p.evaluate(() => document.querySelector('#accessWaiting')?.innerText.replace(/\s+/g, ' ').trim().slice(0, 160) ?? null)
  await p.click('#accOut'); await p.waitForSelector('#luser', { timeout: 15000 }); await sleep(400)
  say('  request', mail, cs, seat, 'screen:', said)
}
async function archive(s, cs) {
  const pid = await pidOf(s, cs); await hit(s, peopleRow(pid), 700)
  await hit(s, '#accEdArchive', 700)
  if (await vis(s, '#dlgOk').count()) await hit(s, '#dlgOk', 700)
  say('  archived', cs, pid, 'note', await waitNote(s)); await sleep(500)
}
let s = await mk()
try {
  await signIn(s, 'ad')
  await adminCat(s, 'Squadrons')
  await hit(s, '#sqNew', 600)
  await s.page.fill('#sqNewNum', '150')
  await s.page.selectOption('#sqNewPlace', 'p1').catch(() => {})
  await s.page.selectOption('#sqNewAdmin', { label: 'Kestrel · 149' })
  await hit(s, '#sqNewSave', 1200)
  await pick(s, 150); await users(s)
  await hit(s, '#accAddOpen', 600)
  await s.page.fill('#accAddCs', 'Mako'); await s.page.fill('#accAddIni', 'MK')
  const sv = await s.page.evaluate(() => [...document.querySelector('#accAddSeat').options].find(o => /^Pilot/i.test(o.textContent))?.value)
  await s.page.selectOption('#accAddSeat', sv); await s.page.selectOption('#accAddCat', 'B')
  await s.page.fill('#accAddName', 'mako'); await sleep(300)
  await s.page.selectOption('#accAddRole', { label: 'Admin' })
  await hit(s, '#accAdd', 300)
  say('  mako added, note', await waitNote(s)); await sleep(800)
  if (await vis(s, '#accAddCancel').count()) await hit(s, '#accAddCancel', 500)
  let m = await map(s); say('  150:', compact(m))
  if (m.toks.some(k => /^p:Kestrel/.test(k))) await setLines(s, 'Kestrel', { 150: 'none' })
  await pick(s, 142); await users(s)
  await setLines(s, 'Hunter', { 149: 'plan', 150: 'view' })
  await setLines(s, 'Ranger', { 149: 'view', 150: 'view' })
  for (const n of [142, 149, 150]) { await pick(s, n); await users(s); say(`  world ${n}:`, compact(await map(s))) }
  await pick(s, 142)
  await signOut(s)
  writeFileSync(resolve(TMP, 'world.json'), J(await s.ctx.storageState()))
  say('  world saved; errs', J(s.errs))
} finally { await done(s) }
s = await mk({ state: W('world.json') })
try {
  await request(s, 'nova@mail', 'n1', '149', 'Nova', 'NV', 'Pilot')
  await request(s, 'blaze@mail', 'b1', '149', 'Blaze', 'BZ', 'WSO')
  await signIn(s, 'ad9'); await users(s)
  say('  wait 149:', compact(await map(s)))
  await signOut(s)
  writeFileSync(resolve(TMP, 'wait.json'), J(await s.ctx.storageState()))
  say('  wait saved; errs', J(s.errs))
} finally { await done(s) }
s = await mk({ state: W('world.json') })
try {
  await signIn(s, 'ad9'); await users(s)
  await archive(s, 'Merlin')
  say('  arch 149:', compact(await map(s)))
  await signOut(s)
  writeFileSync(resolve(TMP, 'arch.json'), J(await s.ctx.storageState()))
  await signIn(s, 'ad9'); await users(s)
  await archive(s, 'Osprey')
  say('  arch2 149:', compact(await map(s)))
  await signOut(s)
  writeFileSync(resolve(TMP, 'arch2.json'), J(await s.ctx.storageState()))
  say('  arch saved; errs', J(s.errs))
} finally { await done(s); await closeAll() }
