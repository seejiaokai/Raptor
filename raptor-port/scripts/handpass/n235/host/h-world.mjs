// h-world.mjs - copied whole 3 Dec 26 (chat 235, U6's FULL check) from docs/mock/2026-12-02-msq-s2-u6-questions/u6-world.mjs, pointed at h-lib.mjs (the frozen build); no press changed.
// u6-world - copied 2 Dec 26 from u5-world, unchanged but for the kit's names.
// u5-world - copied 1 Dec 26 from u4-world, unchanged but for the kit's names. Was: p-world - the walk's base world, made by Saber's own presses (desktop Chromium, then copied into each phone context):
//   1. Admin -> Squadrons -> "+ New squadron" 150 (first admin Kestrel - the form needs one).
//   2. 150 picked, Admin -> Users -> "+ Add a person": Mako (Pilot, CAT B, sign-in "mako", Role Admin) - 150's own admin.
//   3. On 150's page Kestrel's Access to 150 -> None (the first-admin box gave him Plan of 150).
//   4. 142 picked: Hunter -> Plan of 149, View of 150; Ranger -> View of 149 and of 150.
// Writes .tmp/n223-p/world.json. node scripts/handpass/n223/p/p-world.mjs (from raptor-port/)
import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { world, signIn, signOut, adminCat, users, pick, tap, sleep, say, FACT, usersRead, openRow, rowSel, lineBtn, noteNow, close, closeAll, TMP, PID, pidOf, shot } from './h-lib.mjs'
say('u5-world v1 (copy of u4-world)')
export const WORLD = resolve(TMP, 'world.json')
async function setLines(w, pid, where, want) {
  await tap(w, rowSel(pid, where), 700)
  const before = await openRow(w)
  for (const [num, v] of Object.entries(want)) {
    const b = w.page.locator(lineBtn(num, v)).first()
    if (!(await b.count())) { say('  no line', num, v, 'for', pid); continue }
    if ((await b.getAttribute('aria-pressed')) !== 'true') await tap(w, b, 300)
  }
  await tap(w, '#accEdSave', 1000)
  FACT(`set.${pid}`, { before: before?.lines, want, note: await noteNow(w) })
}
const w = await world({ phone: false })
try {
  await signIn(w, 'ad')
  await adminCat(w, 'Squadrons')
  await tap(w, '#sqNew', 600)
  await w.page.fill('#sqNewNum', '150')
  await w.page.selectOption('#sqNewPlace', 'p1').catch(() => {})
  await w.page.selectOption('#sqNewAdmin', { label: 'Kestrel · 149' })
  await tap(w, '#sqNewSave', 1200)
  FACT('squadrons', await w.page.evaluate(() => document.querySelector('#sqList')?.innerText.replace(/\s+/g, ' ').trim()))
  await pick(w, 150); await users(w)
  await tap(w, '#accAddOpen', 700)
  await w.page.fill('#accAddCs', 'Mako'); await w.page.fill('#accAddIni', 'MK')
  const sv = await w.page.evaluate(() => [...document.querySelector('#accAddSeat').options].find(o => /^Pilot/i.test(o.textContent))?.value)
  await w.page.selectOption('#accAddSeat', sv); await w.page.selectOption('#accAddCat', 'B')
  await w.page.fill('#accAddName', 'mako'); await sleep(300)
  await w.page.selectOption('#accAddRole', { label: 'Admin' })
  await tap(w, '#accAdd', 1200)
  FACT('mako.added', await noteNow(w))
  let r = await usersRead(w)
  FACT('p150', { head: r.head, people: r.people.map(p => p.name + '/' + p.sub), folds: r.folds.map(f => f.words) })
  /* Kestrel's Plan of 150 ended - on People of 150 he stands as a Plan holder */
  const kOn = r.people.find(p => p.pid === PID.ad9)
  if (kOn) await setLines(w, PID.ad9, 'people', { 150: 'none' })
  else say('  Kestrel not on 150 People', JSON.stringify(r.people.map(p => p.pid)))
  r = await usersRead(w)
  FACT('p150.after', { head: r.head, people: r.people.map(p => p.name + '/' + p.sub), folds: r.folds.map(f => f.words) })
  await pick(w, 142); await users(w)
  await setLines(w, PID.ad2, 'people', { 149: 'plan', 150: 'view' })
  await setLines(w, PID.us, 'people', { 149: 'view', 150: 'view' })
  for (const n of [142, 149, 150]) {
    await pick(w, n); await users(w)
    const x = await usersRead(w)
    FACT(`world.${n}`, { head: x.head, people: x.people.length, sample: x.people.filter(p => /Saber|Hunter|Ranger|Kestrel|Osprey|Mako/.test(p.name)).map(p => p.name + '/' + p.sub), folds: x.folds.map(f => f.words), arch: x.arch?.words })
  }
  await pick(w, 142)
  await shot(w, 'world-check')
  await signOut(w)
  writeFileSync(WORLD, JSON.stringify(await w.ctx.storageState()))
  say('  world saved', WORLD, 'errs', JSON.stringify(w.errs))
} finally { await close(w); await closeAll() }
