// q-world - U01 on the phone: the base world made by Saber's own presses in the phone browser (WebKit, touch, 402),
// the step-3 block on 150 recorded before and after Kestrel's None, the three pages read, the six sign-ins read.
// Writes .tmp/n232-q/world.json. node scripts/handpass/n232/q/q-world.mjs (from raptor-port/)
import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { world, signIn, signOut, as, adminCat, users, pick, tap, sleep, say, FACT, lay, laySay, layShort, openRow, lineBtn, noteNow, close, closeAll, TMP, PID, shot, pageShot, folder, row, dump, barSq, navPages, curPage } from './q-lib.mjs'
say('q-world v1')
folder('U01')
const WORLD = resolve(TMP, 'world.json')
const anyRow = pid => `#page-admin .acc-row[data-person="${pid}"] .acc-tap`
async function setLines(w, pid, want) {
  await tap(w, anyRow(pid), 700)
  const before = await openRow(w)
  for (const [num, v] of Object.entries(want)) {
    const b = w.page.locator(lineBtn(num, v)).first()
    if (!(await b.count())) { say('  no line', num, v, 'for', pid); continue }
    if ((await b.getAttribute('aria-pressed')) !== 'true') await tap(w, b, 300)
  }
  await tap(w, '#accEdSave', 1000)
  FACT(`set.${pid}`, { before, want, note: await noteNow(w) })
}
const w = await world({ phone: true })
const p = w.page
try {
  await signIn(w, 'ad')
  await adminCat(w, 'Squadrons')
  await tap(w, '#sqNew', 600)
  await p.fill('#sqNewNum', '150')
  await p.selectOption('#sqNewPlace', 'p1').catch(() => {})
  await p.selectOption('#sqNewAdmin', { label: 'Kestrel · 149' })
  await tap(w, '#sqNewSave', 1200)
  FACT('squadrons', await p.evaluate(() => document.querySelector('#sqList')?.innerText.replace(/\s+/g, ' ').trim()))
  await pick(w, 150); await users(w)
  await tap(w, '#accAddOpen', 700)
  await p.fill('#accAddCs', 'Mako'); await p.fill('#accAddIni', 'MK')
  const sv = await p.evaluate(() => [...document.querySelector('#accAddSeat').options].find(o => /^Pilot/i.test(o.textContent))?.value)
  await p.selectOption('#accAddSeat', sv); await p.selectOption('#accAddCat', 'B')
  await p.fill('#accAddName', 'mako'); await sleep(300)
  await p.selectOption('#accAddRole', { label: 'Admin' })
  await tap(w, '#accAdd', 1200)
  FACT('mako.added', await noteNow(w))
  await p.evaluate(() => scrollTo(0, 0)); await sleep(300)
  let L = await lay(w); laySay('150 before', L)
  const blk = L.items.find(i => i.k === 'GHEAD' && i.grp === 'others')
  const b1 = await pageShot(w, 'U01-1-150-block-before', (blk?.y ?? 0) - 10, (L.items.at(-1)?.b ?? 800) + 10)
  const rowsBefore = L.items.filter(i => i.k === 'ROW' && (i.g === 'OTH' || i.g === 'VO')).map(i => i.g + ':' + i.name)
  await setLines(w, PID.ad9, { 150: 'none' })
  await p.evaluate(() => scrollTo(0, 0)); await sleep(300)
  L = await lay(w); laySay('150 after', L)
  const blk2 = L.items.find(i => i.k === 'GHEAD' && i.grp === 'others')
  const b2 = await pageShot(w, 'U01-2-150-block-after', (blk2?.y ?? 0) - 10, (L.items.at(-1)?.b ?? 800) + 10)
  const rowsAfter = L.items.filter(i => i.k === 'ROW' && (i.g === 'OTH' || i.g === 'VO')).map(i => i.g + ':' + i.name)
  row('U01 step3 block on 150', 'RECORD', { before: blk?.t, rowsBefore, after: blk2?.t, rowsAfter }, [b1, b2])
  await pick(w, 142); await users(w)
  await setLines(w, PID.ad2, { 149: 'plan', 150: 'view' })
  await setLines(w, PID.us, { 149: 'view', 150: 'view' })
  for (const n of [142, 149, 150]) {
    await pick(w, n); await users(w)
    const x = await lay(w); laySay(`world ${n} (Saber)`, x)
    const pic = await pageShot(w, `U01-3-${n}-saber-page`, 0, n === 142 ? 900 : 2200)
    say('SHORT', n, layShort({ items: x.items.filter(i => !(i.k === 'ROW' && i.g === 'PEO')) }))
    FACT('peoplecount.' + n, x.items.filter(i => i.k === 'ROW' && i.g === 'PEO').length)
  }
  await pick(w, 142)
  await signOut(w)
  writeFileSync(WORLD, JSON.stringify(await w.ctx.storageState()))
  say('  world saved', WORLD, 'errs', JSON.stringify(w.errs))
  /* the six sign-ins: who and home squadron */
  for (const u of ['ad', 'ad2', 'us', 'ad9', 'us9', 'mako']) {
    await signIn(w, u)
    const who = await p.evaluate(() => { const t = e => (e?.textContent || '').replace(/\s+/g, ' ').trim(); return { badge: t(document.querySelector('#whoBadge, .who, .topbar .user, #userBadge')), bar: t(document.querySelector('.topbar')) .slice(0, 160) } })
    const sq = await barSq(w)
    const s = await shot(w, `U01-4-signin-${u}`, { x: 0, y: 0, w: 402, h: 70 })
    FACT('signin.' + u, { who, sq })
    row('U01 sign-in ' + u, 'RECORD', { sq, bar: who.bar }, [s])
    await signOut(w)
  }
  say('ERRS', JSON.stringify(w.errs))
  dump('q-world.json')
} finally { await close(w); await closeAll() }
