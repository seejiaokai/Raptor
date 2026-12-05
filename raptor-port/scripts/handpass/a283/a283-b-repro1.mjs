// a283-b-repro1 v1 (Walker B, 5 Dec 26) — lot2's two FAILs read again in one world (walk-scripts.md §7): after a master
// admin's look at Help, does the bell's press still say "N new bug report(s)"? Saber (the demo's master admin) as the
// control, Mako (a master admin made on Admin → Users) as the case; each looks by the bell, then by the Help link;
// the ring read at once on Help, after 2 s, on another page, and after a reload.
// Run from raptor-port/: node scripts/handpass/a283/a283-b-repro1.mjs --out docs/img/handpass/2026-12-05-msq-s3-bl3-bl4/b --base http://localhost:4766
import * as L from './a283-b-lib.mjs'
const { row, shot, sleep } = L
L.lot('b-repro1', 'a283-b-repro1 v1')
const p = await L.profile()
const s = await L.win(p)
await L.signIn(s, 'ad')
const add = await L.addPerson(s, { cs: 'Mako', ini: 'MK', seat: 'FCP', signin: 'mk', role: 'admin' })
const made = await L.setRole(s, 'Mako', 'master')
await L.signOut(s)
const seenKeys = () => s.page.evaluate(() => Object.keys(localStorage).filter(k => /bugseen|bugreport/.test(k)))
for (const [u, door] of [['ad', 'bell'], ['mk', 'bell'], ['ad', 'link'], ['mk', 'link']]) {
  await L.signIn(s, 'us9'); await L.fileBug(s, 'Quals', `RP ${u} ${door}`); await L.signOut(s)
  await L.signIn(s, u)
  const r = { u, door, litStart: await L.lit(s) }
  if (door === 'bell') r.first = await L.bellPress(s, `rp-${u}-${door}-first`)
  else await L.help(s)
  r.rows = (await L.helpRead(s)).admin?.rows.slice(0, 2).map(x => [x.text, x.isNew])
  r.keysNow = await seenKeys()
  r.ringOnHelp = await L.reportRing(s, `rp-${u}-${door}-on-help`)
  await sleep(2000)
  await L.go(s, 'viewsched')
  r.ringOtherPage = await L.reportRing(s, `rp-${u}-${door}-other-page`)
  await s.page.reload(); await s.page.waitForSelector('#vWeek .day, #luser', { timeout: 20000 }); await sleep(800)
  if (await L.shown(s, '#luser')) await L.signIn(s, u)
  await L.go(s, 'viewsched')
  r.ringAfterReload = await L.reportRing(s, `rp-${u}-${door}-after-reload`)
  r.keysEnd = await seenKeys()
  row(`repro ${u} by ${door}`, 'RECORD', r)
  await L.signOut(s)
}
row('set-up', 'RECORD', { add, made })
await L.finish()
