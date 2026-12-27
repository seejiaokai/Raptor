// c299-c-f v1 (Walker C) — C49 (last extra squadron taken: sign-in twin), C54 (the plain-user round). --size d|p
import { L, mk, IS_P, SIZE, topbar, adminList, rowsBrief } from './c299-c-setup.mjs'
L.lot('f-' + SIZE, 'v1')
const { s } = await mk()
const tag = IS_P ? 'P' : 'D'
const J = JSON.stringify
const rowOf = (rows, n) => rows.find(r => r.num === String(n))
const backOut = async () => { if (await L.shown(s, '.adm-back')) await L.press(s, '.adm-back', null, 500) }
const openState = async () => { const st = await L.dspState(s); const rows = await L.dspRows(s); return { open: st.open, hue: st.hue && st.hue.v, light: st.light && st.light.v, save: st.save && st.save.lit, reset: st.reset && st.reset.lit, focus: st.focus, r149: rowOf(rows, 149) && rowOf(rows, 149).boxText } }

/* ===== C49 (last extra squadron): Hunter has Plan of 149 only; Saber takes it away; Hunter signs in */
await L.as(s, 'ad')
L.say('  Hunter 149', await L.setAccess(s, 'Hunter', 149, 'plan'))
await L.as(s, 'ad2')
await L.go(s, 'admin'); await backOut()
const c0 = await adminList(s)
L.say('  Hunter with 149:', c0)
await L.as(s, 'ad')
L.say('  take Hunter 149', await L.setAccess(s, 'Hunter', 149, 'none'))
await L.as(s, 'ad2')
await L.go(s, 'admin'); await backOut()
const c1 = await adminList(s)
await L.shot(s, 'c49b-hunter-no-extra')
await L.bellOpen(s, 'c49b-bell'); const bb = await L.bellRead(s); await L.bellClose(s)
L.row(`C49 ${tag} sign-in twin: Hunter after losing his last extra squadron`, c0.some(c => /^Display/.test(c)) && !c1.some(c => /^Display/.test(c)) && bb && bb.show.length <= 1 ? 'PASS' : 'FAIL', { listWith149: c0, listAfter: c1, bellShow: bb && bb.show.map(x => [x.t, x.on, x.color, x.bg]), lines: bb && bb.lines.slice(0, 3).map(l => [l.words.slice(0, 40), l.num && l.num.t]), showRowCount: bb && bb.show.length })

/* ===== C54 */
await L.as(s, 'ad')
L.say('  Hunter 149 again', await L.setAccess(s, 'Hunter', 149, 'plan'))
for (const [u, nm] of [['ad', 'Saber'], ['ad2', 'Hunter']]) {
  await L.as(s, u)
  const t = `c54-${u}`
  await L.go(s, 'admin'); await backOut()
  await L.shot(s, `${t}-1-admin-list`)
  await L.display(s)
  await L.shot(s, `${t}-1b-display-page`)
  const rows0 = await L.dspRows(s)
  L.say('  rows', rows0.map(r => r.num))
  await L.dspOpen(s, 149, `${t}-2-open-149`)
  const st0 = await openState()
  /* a slide by key (desktop) or by setting the slider (phone: no keys) */
  if (!IS_P) { await s.page.locator('[data-testid="display-hue"]').focus(); for (let i = 0; i < 6; i++) { await s.page.keyboard.press('ArrowRight'); await L.sleep(60) } await L.shot(s, `${t}-3-slid-keys`) }
  else await L.dspSet(s, 'hue', st0.hue + 6, `${t}-3-slid`)
  const st1 = await openState()
  L.row(`C54 ${tag} ${u} slide: row, Save lit, Reset`, st1.hue !== st0.hue && st1.save && st1.r149 !== st0.r149 ? 'PASS' : 'FAIL', { before: st0, after: st1 })
  await L.dspSave(s, `${t}-4-save`)
  const st2 = await openState()
  L.row(`C54 ${tag} ${u} Save: kept, Save greys`, !st2.save && st2.r149 === st1.r149 ? 'PASS' : 'FAIL', st2)
  /* slide again, Reset */
  if (!IS_P) { await s.page.locator('[data-testid="display-hue"]').focus(); for (let i = 0; i < 4; i++) { await s.page.keyboard.press('ArrowRight'); await L.sleep(60) } await L.shot(s, `${t}-5-slid-again`) } else await L.dspSet(s, 'hue', st2.hue + 8, `${t}-5-slid-again`)
  await L.dspReset(s, `${t}-6-reset`)
  const st3 = await openState()
  L.row(`C54 ${tag} ${u} slide again then Reset: back to the starting colour at once`, st3.r149 === L.START['149'] && !st3.save ? 'PASS' : 'FAIL', { st3, start: L.START['149'] })
  /* close the row each way */
  await L.dspSet(s, 'hue', 90)
  if (!IS_P) { await s.page.keyboard.press('Escape'); await L.sleep(500); await L.shot(s, `${t}-7-escape`); const e = await openState(); L.row(`C54 ${tag} ${u} Escape closes the row, slide dropped`, e.open === null ? 'PASS' : 'FAIL', e); await L.dspOpen(s, 149) } else L.row(`C54 ${tag} ${u} Escape on a phone`, 'NOT WALKED', 'no keyboard on the phone')
  await L.dspSet(s, 'hue', 90)
  await L.dspOpen(s, 149, `${t}-8-row-pressed-again`)
  const e2 = await openState(); L.row(`C54 ${tag} ${u} the open row pressed again closes it`, e2.open === null ? 'PASS' : 'FAIL', e2)
  await L.dspOpen(s, 149); await L.dspSet(s, 'hue', 90)
  await L.dspOpen(s, 142, `${t}-9-another-row`)
  const e3 = await openState(); L.row(`C54 ${tag} ${u} another row opens, the first closes (one open at a time)`, e3.open === '142' ? 'PASS' : 'FAIL', e3)
  /* a window over the page (lesson 19): the bell closes each of its own ways, the row and the slide stay */
  await L.dspOpen(s, 149); await L.dspSet(s, 'hue', 150, `${t}-10-slid-before-bell`)
  const base = await openState()
  const ways = IS_P ? ['own button', 'tap outside'] : ['own button', 'Escape', 'tap outside']
  for (const way of ways) {
    await L.bellOpen(s, `${t}-11-bell-open-${way.replace(/ /g, '-')}`)
    const opened = await L.bellOpenNow(s)
    if (way === 'own button') await L.press(s, await L.bellSel(s), `${t}-12-bell-ownbtn`, 500)
    else if (way === 'Escape') { await s.page.keyboard.press('Escape'); await L.sleep(500); await L.shot(s, `${t}-12-bell-escape`) }
    else { const x = IS_P ? 200 : 700, y = IS_P ? 700 : 600; if (IS_P) await s.page.touchscreen.tap(x, y); else await s.page.mouse.click(x, y); await L.sleep(500); await L.shot(s, `${t}-12-bell-outside-0`) ; await L.sleep(300); await L.shot(s, `${t}-12-bell-outside`) }
    const closed = !(await L.bellOpenNow(s)); const after = await openState()
    L.row(`C54 ${tag} ${u} bell opened then closed by ${way}: row and slide kept (lesson 19)`, opened && closed && after.open === '149' && after.hue === base.hue ? 'PASS' : 'FAIL', { opened, closed, base, after })
    if (!closed) await L.bellClose(s)
    if (after.open !== '149') { await L.dspOpen(s, 149); await L.dspSet(s, 'hue', 150) }
  }
  /* the phone's back, then every other place that shows the result */
  await L.dspSave(s, `${t}-13-save-final`)
  const finalBox = (await openState()).r149
  if (IS_P) { await L.press(s, '.adm-back', `${t}-14-back`, 600); L.row(`C54 ${tag} ${u} the phone's ‹ back`, 'RECORD', await L.where(s)) }
  await L.go(s, 'viewsched')
  await L.bellOpen(s, `${t}-15-bell-schedpage`); const bs = await L.bellRead(s); await L.bellClose(s)
  L.row(`C54 ${tag} ${u} bell from the schedule page wears the saved colour`, bs && bs.show.some(x => x.t === '149' && (x.color === finalBox || !x.on)) ? 'PASS' : 'FAIL', { savedBox: finalBox, show: bs && bs.show.map(x => [x.t, x.on, x.color]), lineNums: bs && bs.lines.filter(l => l.num).map(l => [l.num.t, l.num.color]) })
  await L.go(s, 'editsched')
  let board = false
  try { await s.page.evaluate(() => window.openScheduler(0)); await s.page.waitForSelector('#sbDone', { timeout: 6000 }); board = true } catch {}
  if (board) {
    await L.sleep(600)
    await L.bellOpen(s, `${t}-16-board-bell`); const bb2 = await L.bellRead(s); await L.shot(s, `${t}-16b-board-bell-list`)
    L.row(`C54 ${tag} ${u} the board's bell wears the saved colour`, bb2 && bb2.show.some(x => x.t === '149' && (x.color === finalBox || !x.on)) ? 'PASS' : 'FAIL', { savedBox: finalBox, show: bb2 && bb2.show.map(x => [x.t, x.on, x.color]), lines: bb2 && bb2.lines.slice(0, 3).map(l => [l.words.slice(0, 30), l.num && l.num.color]) })
    await L.bellClose(s)
    await L.press(s, '#sbDone', `${t}-17-board-done`, 600)
  } else L.row(`C54 ${tag} ${u} the board's bell`, 'NOT WALKED', { reason: 'the board did not open (opened by openScheduler(0) — a view, not a data change)' })
  await L.go(s, 'admin'); await backOut(); await L.display(s)
  const pv = await L.dspPreview(s)
  await L.dspOpen(s, 149)
  await L.shot(s, `${t}-18-preview`)
  L.row(`C54 ${tag} ${u} preview shows the saved colour`, 'RECORD', { savedBox: finalBox, previewBoxes: pv && pv.boxes.map(b => [b.t, b.bg]), words: pv && pv.words.slice(0, 120) })
  await L.gotoApp(s)
  if (await L.shown(s, '#luser')) await L.signIn(s, u)
  await L.go(s, 'admin'); await backOut(); await L.display(s)
  const rr = rowOf(await L.dspRows(s), 149)
  await L.shot(s, `${t}-19-after-reload`)
  L.row(`C54 ${tag} ${u} after a reload the colour is kept`, rr && rr.boxText === finalBox ? 'PASS' : 'FAIL', { savedBox: finalBox, now: rr && rr.boxText })
}
await L.finish()
