// e-pu v1 (walker E, chat 226, 1 Dec 26) - PU-D, the plain-user round, desktop 125%: Kestrel on 149, base world.
// node scripts/handpass/n226/e/e-pu.mjs (from raptor-port/), the build served at :4748.
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { world, signIn, users, tap, sleep, say, FACT, usersRead, openRow, rowSel, foldSel, foldUnit, pidOf, setFind, typeFind, noteNow, close, closeAll, TMP, PID, row, dump, order, pic, picEl, focusNow, sideways, shot, pickDate, isoPlus, loc, barPaint } from './e-lib.mjs'
say('e-pu v2 (date in this month; whole-section pictures; top bar read by its paint)')
const base = JSON.parse(readFileSync(resolve(TMP, 'world.json'), 'utf8'))
const w = await world({ state: base })
const p = w.page
const O = async () => (await order(w)) || []
const J = JSON.stringify
try {
  await signIn(w, 'ad9'); await users(w)
  // 1. the page top to bottom
  let o = await O(); FACT('pu1.order', o)
  let r = await usersRead(w); FACT('pu1.people', { head: r.head, n: r.people.length, names: r.people.map(x => x.name.replace(/142$/, '')) })
  const az = r.people.map(x => x.name.replace(/142$/, '')); const sorted = [...az].sort((a, b) => a.localeCompare(b))
  const s1 = await pic(w, 'PU-1-page')
  const want1 = ['TOP[Find,Filter,AddOpen]', 'H:Waiting for access', 'WAITING-EMPTY:Nobody is waiting for access.', 'RULE', 'H:People · 10', 'PEOPLE-LIST(11 rows,cols)', 'RULE', 'FOLD[▸ 142 · 61 people rows=0]', 'FOLD[▸ 150 · 1 person rows=0]']
  row('PU-1 order', J(o) === J(want1) && J(az) === J(sorted) && !o.some(x => x.startsWith('ARCH')) ? 'PASS' : 'FAIL', { order: o, az: J(az) === J(sorted), names: az, wide: await sideways(w) }, s1)
  const full1 = J(o)
  // 2. press "People · 10", at its left edge (where an arrow would stand) and its middle
  const hb = await p.locator('#page-admin .od-head .adm-sub').first().boundingBox()
  const cursorH = await p.locator('#page-admin .od-head .adm-sub').first().evaluate(e => getComputedStyle(e).cursor)
  await p.mouse.click(hb.x + 3, hb.y + hb.height / 2); await sleep(400)
  const o2a = await O()
  await p.mouse.click(hb.x + hb.width / 2, hb.y + hb.height / 2); await sleep(400)
  const o2b = await O()
  const tagH = await p.locator('#page-admin .od-head .adm-sub').first().evaluate(e => e.tagName + ' role=' + e.getAttribute('role') + ' tabindex=' + e.getAttribute('tabindex') + ' aria-expanded=' + e.getAttribute('aria-expanded'))
  const s2 = await pic(w, 'PU-2-people-pressed')
  row('PU-2 People heading inert', J(o2a) === full1 && J(o2b) === full1 ? 'PASS' : 'FAIL', { tag: tagH, cursor: cursorH, afterEdge: o2a, afterMid: J(o2b) === full1 }, s2)
  // 3. open and close 142, then 150
  const u142 = await foldUnit(w, 142), u150 = await foldUnit(w, 150)
  const f3 = []
  await tap(w, foldSel(u142), 500); f3.push(await O()); const s3a = await pic(w, 'PU-3-142-open', { top: false })
  await tap(w, foldSel(u142), 500); f3.push(await O())
  await tap(w, foldSel(u150), 500); f3.push(await O()); const s3b = await pic(w, 'PU-3-150-open')
  await tap(w, foldSel(u150), 500); f3.push(await O())
  row('PU-3 folds open/close', f3[0].includes('FOLD[▾ 142 · 61 people rows=61]') && J(f3[1]) === full1 && f3[2].includes('FOLD[▾ 150 · 1 person rows=1]') && J(f3[3]) === full1 ? 'PASS' : 'FAIL', { f3 }, [s3a, s3b])
  // 4. Filter: button, outside, Escape
  const fo = () => p.evaluate(() => { const e = document.querySelector('#accFilterPanel'); if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 1 })
  const res4 = {}
  await tap(w, '#accFilter', 400); res4.openBtn = await fo(); const s4a = await shot(w, 'PU-4-filter-open', await (async () => { const b = await p.locator('#accFilterPanel').boundingBox(); const t = await p.locator('#accTop').boundingBox(); return b && t ? { x: t.x, y: t.y, w: t.width, h: b.y + b.height - t.y } : null })())
  const pb = await p.locator('#accFilterPanel').boundingBox(); res4.panelInView = pb ? pb.y >= 0 && pb.y + pb.height <= 864 : null
  await tap(w, '#accFilter', 400); res4.closeBtn = !(await fo()); res4.focusBtn = await focusNow(w)
  await tap(w, '#accFilter', 400); res4.open2 = await fo()
  const wb = await p.locator('#accWaitHead').boundingBox(); await p.mouse.click(wb.x + wb.width + 200, wb.y + 4); await sleep(400); res4.closeOutside = !(await fo()); res4.focusOutside = await focusNow(w)
  await tap(w, '#accFilter', 400); res4.open3 = await fo()
  await p.keyboard.press('Escape'); await sleep(400); res4.closeEsc = !(await fo()); res4.focusEsc = await focusNow(w)
  const s4b = await picEl(w, 'PU-4-filter-closed-esc', '#accTop', 12)
  row('PU-4 Filter opens and closes three ways', res4.openBtn && res4.closeBtn && res4.open2 && res4.closeOutside && res4.open3 && res4.closeEsc && /accFilter/.test(res4.focusEsc || '') ? 'PASS' : 'FAIL', res4, [s4a, s4b])
  // 5. Pilots -> Filter · 1, Showing line; Clear
  await tap(w, '#accFilter', 400)
  const pil = p.locator('#accFilterPanel [data-ftick]').filter({ hasText: /^(✓ )?Pilots?$/ }).first()
  const ticks = await p.evaluate(() => [...document.querySelectorAll('#accFilterPanel [data-ftick]')].map(b => b.dataset.ftick + '=' + b.textContent.trim()))
  FACT('pu5.ticks', ticks)
  await tap(w, pil, 400)
  const panelStill = await fo()
  await p.keyboard.press('Escape'); await sleep(300)
  const fbtn = await p.evaluate(() => { const b = document.querySelector('#accFilter'); return { words: b.textContent.trim(), lit: b.classList.contains('on'), bg: getComputedStyle(b).backgroundColor } })
  o = await O()
  const s5a = await pic(w, 'PU-5-pilots')
  await tap(w, '#accShowingClear', 500)
  const o5b = await O(); const fbtn2 = await p.evaluate(() => { const b = document.querySelector('#accFilter'); return { words: b.textContent.trim(), lit: b.classList.contains('on') } })
  const s5b = await pic(w, 'PU-5-cleared')
  row('PU-5 Pilots tick and Showing Clear', panelStill && /Filter · 1/.test(fbtn.words) && fbtn.lit && o.includes('SHOWING:Showing 6 of 11 · Clear') && J(o5b) === full1 && !fbtn2.lit ? 'PASS' : 'FAIL', { panelStayedOpen: panelStill, fbtn, order: o, after: o5b, fbtn2 }, [s5a, s5b])
  // 6. "Osprey"
  await typeFind(w, 'Osprey')
  o = await O(); r = await usersRead(w)
  const s6 = await pic(w, 'PU-6-osprey')
  row('PU-6 Osprey only', J(o) === J(['TOP[Find,Filter,AddOpen]', 'H:People · 10', 'PEOPLE-LIST(1 rows,cols)']) && r.people.length === 1 && r.people[0].name === 'Osprey' ? 'PASS' : 'FAIL', { order: o, people: r.people.map(x => x.name) }, s6)
  // 7. clear by deleting the letters (D)
  await p.locator('#accFind').click(); await p.keyboard.press('End')
  for (let i = 0; i < 6; i++) { await p.keyboard.press('Backspace'); await sleep(90) }
  await sleep(400); o = await O()
  const s7 = await pic(w, 'PU-7-cleared')
  row('PU-7 cleared by deleting', J(o) === full1 && (await p.inputValue('#accFind')) === '' ? 'PASS' : 'FAIL', { order: o, box: await p.inputValue('#accFind') }, s7)
  // 8. open Osprey's row, Cancel; Kestrel's own row
  await tap(w, rowSel(PID.us9), 600)
  const or8 = await openRow(w); const s8a = await picEl(w, 'PU-8-osprey-open', `#page-admin .acc-row[data-person="${PID.us9}"]`, 16)
  await tap(w, '#accEdCancel', 500)
  const closed8 = !(await openRow(w))
  const own = p.locator(`#page-admin [data-testid="acc-groups"] .acc-row[data-person="${PID.ad9}"]`).first()
  const ownInfo = await own.evaluate(r => ({ text: r.textContent.replace(/\s+/g, ' ').trim(), btnDisabled: r.querySelector('.acc-tap').disabled, title: r.querySelector('.acc-tap').getAttribute('title') }))
  const ob = await own.locator('.acc-tap').boundingBox()
  await p.mouse.click(ob.x + 40, ob.y + ob.height / 2); await sleep(500)
  const openedOwn = await openRow(w)
  await p.mouse.move(ob.x + 40, ob.y + ob.height / 2); await sleep(1600)
  const s8b = await picEl(w, 'PU-8-own-row-hover', `#page-admin [data-testid="acc-groups"] .acc-row[data-person="${PID.ad9}"]`, 16)
  row('PU-8 open/cancel; own row', or8?.pid === PID.us9 && closed8 && /you/.test(ownInfo.text) && ownInfo.btnDisabled && !openedOwn && ownInfo.title === 'Your own account — another admin can change it' ? 'PASS' : 'FAIL', { opened: or8?.pid, closed8, own: ownInfo, openedOwn: openedOwn?.pid ?? null, note: 'the hover hint is the button title (the browser tooltip is not painted in a headless picture)' }, [s8a, s8b])
  // 9. + Add a person -> form; opener leaves; Cancel -> back
  await tap(w, '#accAddOpen', 600)
  const o9 = await O(); const s9a = await pic(w, 'PU-9-add-open')
  await tap(w, '#accAddCancel', 500)
  const o9b = await O(); const focus9 = await focusNow(w)
  row('PU-9 Add opens and cancels', o9[0] === 'TOP[Find,Filter]' && o9[1] === 'ADDFORM' && J(o9b) === full1 ? 'PASS' : 'FAIL', { open: o9, after: o9b, focusAfterCancel: focus9 }, s9a)
  // 10. archive Merlin
  const mer = await pidOf(w, 'Merlin'); FACT('merlin', mer)
  await tap(w, rowSel(mer), 600); await tap(w, '#accEdArchive', 900)
  const n10 = await noteNow(w); o = await O()
  const s10a = await pic(w, 'PU-10-merlin-archived')
  const iP = o.findIndex(x => x.startsWith('PEOPLE-LIST')), iA = o.findIndex(x => x.startsWith('ARCH['))
  const ok10 = o.includes('H:People · 9') && iA === iP + 1 && o[iA + 1] === 'RULE' && o[iA] === 'ARCH[▸ Archived · 1 rows=0]'
  await tap(w, '#accArchToggle', 500); const o10b = await O()
  await tap(w, `#accArchList .acc-row[data-person="${mer}"] .acc-tap`, 600); const or10 = await openRow(w)
  const s10b = await picEl(w, 'PU-10-merlin-archived-open', '#accArchived', 12)
  await tap(w, `#accArchList .acc-row[data-person="${mer}"] .acc-tap`, 500); const closedA = !(await openRow(w))
  await tap(w, '#accArchToggle', 500); const o10c = await O()
  row('PU-10 archive Merlin; Archived fold', ok10 && o10b.includes('ARCH[▾ Archived · 1 rows=1]') && or10?.pid === mer && closedA && o10c.includes('ARCH[▸ Archived · 1 rows=0]') ? 'PASS' : 'FAIL', { note: n10, order: o, openArch: o10b, archRow: or10?.btns, closedA, folded: o10c }, [s10a, s10b])
  // 11. restore with a Post in date
  await tap(w, '#accArchToggle', 500)
  await tap(w, `#accArchList .acc-row[data-person="${mer}"] .acc-tap`, 600)
  const dt = isoPlus(2); const picked = await pickDate(w, '#accArPostIn', dt)
  const boxWords = await p.locator('#accArPostIn').textContent()
  await tap(w, '#accArRestore', 900)
  const n11 = await noteNow(w); o = await O()
  const s11 = await pic(w, 'PU-11-restored')
  row('PU-11 restore', !o.some(x => x.startsWith('ARCH')) && o.includes('H:People · 10') && o.some(x => x.startsWith('PEOPLE-LIST(11')) ? 'PASS' : 'FAIL', { picked: dt + ':' + picked, box: boxWords, note: n11, order: o }, s11)
  // throughout: sideways scroll and the top bar while scrolling
  await tap(w, foldSel(u142), 500)
  const scr = []
  for (const y of [300, 900, 1800, 2600, 99999]) {
    await p.mouse.move(700, 500); await p.mouse.wheel(0, 0); await p.evaluate(y => scrollTo(0, y), y); await sleep(250)
    scr.push(await barPaint(w))
  }
  await p.evaluate(() => scrollTo(0, 1500)); await sleep(300)
  const s12 = await shot(w, 'PU-12-scrolled-topbar', { x: 0, y: 0, w: 1536, h: 160 })
  await p.evaluate(() => scrollTo(0, 0)); await tap(w, foldSel(u142), 400)
  row('PU-throughout no sideways scroll, top bar whole', scr.every(s => s && !s.wide && s.inBar && s.bg && !/rgba\(.*, 0\.\d+\)$/.test(s.bg)) ? 'PASS' : 'FAIL', scr, s12)
  FACT('errs', w.errs)
  dump('pu.json')
} finally { await close(w); await closeAll() }
