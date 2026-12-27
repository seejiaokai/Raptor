// p-world - walker P (chat 232, U5): the base world built on the PHONE (WebKit 402, touch) by Saber's own presses, and
// U01's reads. Copied from the kit's u5-world.mjs with U5's one change (step 3: Kestrel's Plan of 150 ended from his row in
// 150's "From other squadrons"). Writes .tmp/n232-p/world.json.  node scripts/handpass/n232/p/p-world.mjs (from raptor-port/)
import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { world, signIn, signOut, adminCat, users, pick, tap, sleep, say, FACT, openRow, lineBtn, noteNow, close, closeAll, TMP, PID, shot, row, dump, barSq, openBurger, closeBurger } from './p-lib.mjs'
import { look, groups, clipOf, topShot } from './p-read.mjs'
say('p-world v1')
const WORLD = resolve(TMP, 'world.json')
const anyRow = pid => `#page-admin .acc-row[data-person="${pid}"] .acc-tap`
async function setLines(w, pid, want) {
  await tap(w, anyRow(pid), 700)
  const before = await openRow(w)
  for (const [num, v] of Object.entries(want)) {
    const b = w.page.locator(lineBtn(num, v)).first()
    if (!(await b.count())) throw new Error(`no ${v} line of ${num} on ${pid}'s opened row`)
    if ((await b.getAttribute('aria-pressed')) !== 'true') await tap(w, b, 300)
  }
  await tap(w, '#accEdSave', 1000)
  FACT(`set.${pid}`, { before: before?.lines, want, note: await noteNow(w) })
}
const w = await world({ phone: true })
try {
  await signIn(w, 'ad')
  await adminCat(w, 'Squadrons')
  await tap(w, '#sqNew', 600)
  await w.page.fill('#sqNewNum', '150')
  await w.page.selectOption('#sqNewPlace', 'p1').catch(() => {})
  await w.page.selectOption('#sqNewAdmin', { label: 'Kestrel · 149' })
  await tap(w, '#sqNewSave', 1200)
  FACT('squadrons', await w.page.evaluate(() => document.querySelector('#sqList')?.innerText.replace(/\s+/g, ' ').trim()))
  if (!(await pick(w, 150))) throw new Error('150 not offered')
  await users(w)
  await tap(w, '#accAddOpen', 700)
  await w.page.fill('#accAddCs', 'Mako'); await w.page.fill('#accAddIni', 'MK')
  const sv = await w.page.evaluate(() => [...document.querySelector('#accAddSeat').options].find(o => /^Pilot/i.test(o.textContent))?.value)
  await w.page.selectOption('#accAddSeat', sv); await w.page.selectOption('#accAddCat', 'B')
  await w.page.fill('#accAddName', 'mako'); await sleep(300)
  await w.page.selectOption('#accAddRole', { label: 'Admin' })
  await tap(w, '#accAdd', 1200)
  FACT('mako.added', await noteNow(w))
  await sleep(2500)
  /* U01 step 3: the block on 150 before Kestrel's None */
  await look(w, 'u01.150.before')
  FACT('u01.150.before.groups', await groups(w))
  await w.page.locator('#accOthers').scrollIntoViewIfNeeded().catch(() => {})
  await sleep(300)
  const c1 = await clipOf(w, ['#accOthers'])
  const p1 = await shot(w, 'U01-1-150-block-before', c1)
  await setLines(w, PID.ad9, { 150: 'none' })
  await sleep(2500)
  await look(w, 'u01.150.after')
  const g2 = await groups(w)
  FACT('u01.150.after.groups', g2)
  await w.page.locator('#accOthers').scrollIntoViewIfNeeded().catch(() => {})
  await sleep(300)
  const p2 = await shot(w, 'U01-2-150-block-after', await clipOf(w, ['#accOthers']))
  row('U01 step3 150 block before/after', 'RECORD', { after: g2.oth }, [p1, p2])
  if (!(await pick(w, 142))) throw new Error('142 not offered')
  await users(w)
  await setLines(w, PID.ad2, { 149: 'plan', 150: 'view' })
  await setLines(w, PID.us, { 149: 'view', 150: 'view' })
  await signOut(w)
  writeFileSync(WORLD, JSON.stringify(await w.ctx.storageState()))
  say('  world saved', WORLD, 'errs', JSON.stringify(w.errs))
} finally { await close(w); await closeAll() }
dump('p-world.json')
