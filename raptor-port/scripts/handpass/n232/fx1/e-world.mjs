// e-world - walker E's base world for U5 (chat 232), by Saber's own presses (chat 230's u5-world, with U5's one change:
// Kestrel's Plan of 150 is ended from his row in 150's "From other squadrons" - the scenario list's Rules, step 3).
// Writes .tmp/n232-e/world.json. node scripts/handpass/n232/e/e-world.mjs (from raptor-port/)
import { world, signIn, signOut, adminCat, users, pick, tap, sleep, say, FACT, usersRead, openRow, lineBtn, noteNow, close, closeAll, PID, shot } from './e-lib.mjs'
import { save, logLayout, groups, crop, PANEL } from './e-more.mjs'
say('e-world v1')
const anyRow = pid => `#page-admin .acc-row[data-person="${pid}"] .acc-tap`
async function setLines(w, pid, want, sel = anyRow(pid)) {
  await tap(w, sel, 700)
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
  await pick(w, 150); await users(w)
  await tap(w, '#accAddOpen', 700)
  await w.page.fill('#accAddCs', 'Mako'); await w.page.fill('#accAddIni', 'MK')
  const sv = await w.page.evaluate(() => [...document.querySelector('#accAddSeat').options].find(o => /^Pilot/i.test(o.textContent))?.value)
  await w.page.selectOption('#accAddSeat', sv); await w.page.selectOption('#accAddCat', 'B')
  await w.page.fill('#accAddName', 'mako'); await sleep(300)
  await w.page.selectOption('#accAddRole', { label: 'Admin' })
  await tap(w, '#accAdd', 1200)
  FACT('mako.added', await noteNow(w))
  await w.page.evaluate(() => scrollTo(0, 0))
  FACT('u01.150.before', await groups(w))
  await logLayout(w, '150 before Kestrel None')
  await crop(w, 'U01-1-150-block-before', ['#accOthers'])
  const where = (await usersRead(w)).people.find(p => p.pid === PID.ad9) ? 'people' : 'block'
  FACT('u01.kestrel.on150.stands', where)
  await setLines(w, PID.ad9, { 150: 'none' }, where === 'people' ? `#page-admin [data-testid="acc-groups"] .acc-row[data-person="${PID.ad9}"] .acc-tap` : `#accOtherList .acc-row[data-person="${PID.ad9}"] .acc-tap`)
  FACT('u01.150.after', await groups(w))
  await crop(w, 'U01-2-150-block-after', ['#accOthers'])
  await pick(w, 142); await users(w)
  await setLines(w, PID.ad2, { 149: 'plan', 150: 'view' })
  await setLines(w, PID.us, { 149: 'view', 150: 'view' })
  await signOut(w)
  await save(w, 'world')
  say('  errs', JSON.stringify(w.errs))
} finally { await close(w); await closeAll() }
