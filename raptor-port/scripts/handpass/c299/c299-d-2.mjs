// c299-d-2 v1 (Walker D, 6 Dec 26) — C36 Show switched off; C37 Saber's 149, off from the start. D (--phone for P).
import * as D from './c299-d-lib.mjs'
const L = D
L.lot('d2' + D.sfx, 'v1')
const GREY = 'rgb(182, 192, 203)', BLUE = 'rgb(59, 198, 232)'
const bs = (b, n) => b && b.show.find(x => x[0] === String(n))
/* one state of the Show row and the lines, read from the real bell */
async function state(s, label, pic) {
  await L.bellOpen(s, pic)
  const b = norm(await L.bellRead(s))
  await L.shot(s, pic + '-list', '[data-testid="bell-list"]')
  await L.bellClose(s)
  return b
}
const norm = b => b && { show: b.show.map(x => [x.t, x.on ? 'on' : 'off', x.color]), lines: b.lines.map(l => ({ w: l.words.slice(0, 50), num: l.num && { t: l.num.t, color: l.num.color }, after: l.after && { t: l.after.t, color: l.after.color } })) }
const brief = b => b
const rowsNow = async s => { await L.display(s); await L.shot(s, 'rows-' + Date.now() % 100000); return L.dspRows(s) }
/* ---------------- C36 */
if (L.want('c36')) {
  const p = await L.profile({ size: D.SIZE }); const s = await L.win(p)
  await D.mkWorld(s, { k142: true, n150: true })
  await L.signIn(s, 'ad2')
  await L.display(s)
  await L.dspOpen(s, 142); await L.dspSet(s, 'hue', 280); await L.dspSave(s, 'c36-01-save142')
  await L.dspOpen(s, 149); await L.dspSet(s, 'hue', 120); await L.dspSave(s, 'c36-02-save149')
  const rows0 = await L.dspRows(s)
  const col = n => rows0.find(r => r.num === String(n)).boxText
  L.row('C36.0 distinct colours saved', 'RECORD', { rows: rows0.map(r => [r.num, r.boxText]) })
  /* S1: 149 off */
  await L.bellOpen(s, 'c36-03-bell'); await L.showPress(s, 149, 'c36-04-149-off'); await L.bellClose(s)
  let b = await state(s, 'S1', 'c36-05-s1')
  let r = await rowsNow(s)
  const s1ok = r.map(x => x.num).join() === '142,149,150' && bs(b, 149)[1] === 'off' && bs(b, 149)[2] === GREY && bs(b, 142)[1] === 'on' && bs(b, 142)[2] === col(142) && bs(b, 150)[1] === 'on'
  L.row('C36.1 149 off: Display keeps all rows, 142 first; off button plain grey; two on wear his colours', s1ok ? 'PASS' : 'FAIL', { rows: r.map(x => [x.num, x.boxText]), bell: brief(b) }, ['c36-05-s1-list.png'])
  /* S2: 142 off, 149 on, 150 off — one left on */
  await L.bellOpen(s); await L.showSet(s, { 142: false, 149: true, 150: false }); await L.bellClose(s)
  b = await state(s, 'S2', 'c36-06-s2')
  r = await rowsNow(s)
  const s2ok = r.map(x => x.num).join() === '142,149,150' && bs(b, 149)[1] === 'on' && bs(b, 149)[2] === BLUE && bs(b, 142)[2] === GREY && bs(b, 150)[2] === GREY && b.lines.every(l => !l.num)
  L.row('C36.2 only 149 on: one button the app\'s light blue, no numbers on lines; Display keeps all rows', s2ok ? 'PASS' : 'FAIL', { rows: r.map(x => [x.num, x.boxText]), bell: brief(b) }, ['c36-06-s2-list.png'])
  /* S3: all off, if allowed */
  await L.bellOpen(s); await L.showPress(s, 149, 'c36-07-149-off-too'); const b3a = norm(await L.bellRead(s)); await L.bellClose(s)
  b = await state(s, 'S3', 'c36-08-s3')
  r = await rowsNow(s)
  L.row('C36.3 every one off (is it allowed?)', 'RECORD', { rows: r.map(x => [x.num, x.boxText]), bell: brief(b), afterPress: brief(b3a) }, ['c36-08-s3-list.png'])
  /* S4: all back on */
  await L.bellOpen(s); await L.showSet(s, { 142: true, 149: true, 150: true }); await L.bellClose(s)
  b = await state(s, 'S4', 'c36-09-s4')
  const s4ok = ['142', '149', '150'].every(n => bs(b, n)[1] === 'on' && bs(b, n)[2] === (rows0.find(x => x.num === n).boxText))
  L.row('C36.4 each back on: the buttons wear his colours again', s4ok ? 'PASS' : 'FAIL', { bell: brief(b), rows0: rows0.map(x => [x.num, x.boxText]) }, ['c36-09-s4-list.png'])
  /* S5: a colour saved for 142 while 142 is off is worn when it is switched on */
  await L.bellOpen(s); await L.showPress(s, 142, 'c36-10-142-off'); await L.bellClose(s)
  await L.display(s); await L.dspOpen(s, 142); await L.dspSet(s, 'hue', 200); await L.dspSave(s, 'c36-11-save142-while-off')
  const c142 = (await L.dspRows(s)).find(x => x.num === '142').boxText
  await L.bellOpen(s); await L.showPress(s, 142, 'c36-12-142-on'); await L.bellClose(s)
  b = await state(s, 'S5', 'c36-13-s5')
  const s5ok = c142 !== col(142) && bs(b, 142)[1] === 'on' && bs(b, 142)[2] === c142 && b.lines.filter(l => l.num && l.num.t === '142').every(l => l.num.color === c142)
  L.row('C36.5 a colour saved for 142 while it was off is worn when it is switched on', s5ok ? 'PASS' : 'FAIL', { saved: c142, was: col(142), bell: brief(b) }, ['c36-13-s5-list.png'])
  await L.signOut(s)
}
/* ---------------- C37 */
if (L.want('c37') && !D.PH) {
  const p = await L.profile({ size: D.SIZE }); const s = await L.win(p)
  await D.mkWorld(s, { k142: true, n150: false })
  /* Hunter rings Saber's bell, through a real door (an account change) */
  await L.signIn(s, 'ad2')
  const hn = await L.setAccess(s, 'Ranger', 149, 'view')
  L.row('C37.0 Hunter\'s account change to ring Saber\'s bell', 'RECORD', { notes: hn })
  await L.signOut(s)
  await L.signIn(s, 'ad')
  const cats = await s.page.evaluate(() => [...document.querySelectorAll('#page-admin button.adm-cat')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.textContent.replace(/\s+/g, ' ').trim().slice(0, 30)))
  await L.go(s, 'admin'); await L.shot(s, 'c37-01-admin')
  const cats2 = await s.page.evaluate(() => [...document.querySelectorAll('#page-admin button.adm-cat')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.textContent.replace(/\s+/g, ' ').trim().slice(0, 30)))
  await L.display(s); await L.shot(s, 'c37-02-display')
  const rows = await L.dspRows(s)
  L.row('C37.1 EXPECTED the entry there and 149 listed though off', cats2.some(c => /^Display/.test(c)) && rows.some(r => r.num === '149') && rows.some(r => r.num === '142') ? 'PASS' : 'FAIL', { cats: cats2, rows: rows.map(r => [r.num, r.boxText]) }, ['c37-02-display.png'])
  const b0 = await state(s, 'fresh', 'c37-03-bell-fresh')
  L.row('C37.2 Saber\'s bell before: 149 off', 'RECORD', brief(b0), ['c37-03-bell-fresh-list.png'])
  await L.dspOpen(s, 149, 'c37-04-open149'); await L.dspSet(s, 'hue', 120, 'c37-05-slid'); await L.dspSave(s, 'c37-06-saved')
  const col149 = (await L.dspRows(s)).find(r => r.num === '149').boxText
  const pv = await D.dspPreviewFull(s)
  await L.shot(s, 'c37-07-preview', '.dsp-preview')
  const b1 = await state(s, 'saved', 'c37-08-bell-saved')
  const ok1 = bs(b1, 149)[1] === 'off' && bs(b1, 149)[2] === GREY && bs(b1, 142)[1] === 'on' && bs(b1, 142)[2] === BLUE && b1.lines.every(l => !l.num)
  L.row('C37.3 EXPECTED the real bell: 149 plain grey, 142 light blue, no numbers', ok1 ? 'PASS' : 'FAIL', brief(b1), ['c37-08-bell-saved-list.png'])
  L.row('C37.4 RECORD (reading (b), shown to him): the preview beside the real bell', 'RECORD', { preview: pv, realBell: brief(b1) }, ['c37-07-preview.png', 'c37-08-bell-saved-list.png'])
  await L.bellOpen(s); await L.showPress(s, 149, 'c37-09-149-on'); await L.bellClose(s)
  const b2 = await state(s, 'on', 'c37-10-bell-149-on')
  const ok2 = bs(b2, 149)[1] === 'on' && bs(b2, 149)[2] === col149 && bs(b2, 142)[2] !== BLUE
  L.row('C37.5 EXPECTED 149 switched on: green at once', ok2 ? 'PASS' : 'FAIL', { col149, bell: brief(b2) }, ['c37-10-bell-149-on-list.png'])
  await L.signOut(s)
}
await L.finish()
