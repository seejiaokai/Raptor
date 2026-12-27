// c299-d-3 v1 (Walker D, 6 Dec 26) — C38 a Save leaves no trace for anyone; C40 Admin -> Data's clean-ups. Desktop (D).
import * as D from './c299-d-lib.mjs'
const L = D
L.lot('d3' + D.sfx, 'v1')
/* the changes window (the top bar's "Changes" button): its words, its tabs, each tab's lines counted */
async function hist(s, name) {
  if (await L.shown(s, '#histBtn') === false) { await L.go(s, 'editsched') }
  await L.press(s, '#histBtn', name, 700)
  const read = () => s.page.evaluate(() => {
    const tb = [...document.querySelectorAll('button')].find(b => b.getBoundingClientRect().width > 1 && /^All changes/.test(b.textContent.trim()))
    if (!tb) return null
    let w = tb; for (let i = 0; i < 10 && w.parentElement && !/Changes · week/.test(w.textContent); i++) w = w.parentElement
    const tabs = [...w.querySelectorAll('button')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.textContent.replace(/\s+/g, ' ').trim()).filter(t => /^(New to you|All changes)/.test(t))
    return { tabs, head: w.textContent.replace(/\s+/g, ' ').trim().slice(0, 300) }
  })
  const r0 = await read()
  const out = { initial: r0 }
  for (const label of ['All changes', 'New to you']) {
    const ok = await s.page.evaluate(label => { const b = [...document.querySelectorAll('button')].find(b => b.getBoundingClientRect().width > 1 && b.textContent.replace(/\s+/g, ' ').trim().startsWith(label)); if (!b) return false; document.querySelectorAll('[data-d3tab]').forEach(e => e.removeAttribute('data-d3tab')); b.setAttribute('data-d3tab', '1'); return true }, label)
    if (ok) { await L.press(s, '[data-d3tab="1"]', null, 500); out[label] = await read(); if (name) await L.shot(s, name + '-' + label.replace(/\s/g, '')) } else out[label] = 'no such tab'
  }
  if (await L.shown(s, '.floatwin .win-x')) await L.press(s, '.floatwin .win-x', null, 400); else await s.page.keyboard.press('Escape')
  await L.sleep(300)
  return out
}
if (L.want('c38')) {
  const p = await L.profile({ size: D.SIZE }); const s = await L.win(p)
  await D.mkWorld(s, { k142: false, n150: false })
  /* an ordinary change by Saber first, so the changes window holds something Hunter has not seen */
  await L.signIn(s, 'ad'); L.say('  saber remark', await D.remark(s, ' ZQ38')); await L.signOut(s)
  await L.signIn(s, 'ad2')
  const hA =await D.bellSnap(s, 'c38-01-hunter-before')
  const chA = await hist(s, 'c38-02-hunter-changes-before')
  L.row('C38.1 Hunter before: bell and changes window', 'RECORD', { lit: await L.bellLit(s), bell: hA && { lines: hA.lines.map(l => [l.w, l.unread]), show: hA.show.map(x => x[0] + x[1]) }, changes: chA }, ['c38-01-hunter-before-list.png'])
  await L.signOut(s)
  await L.signIn(s, 'ad')
  const sA = await D.bellSnap(s, 'c38-03-saber-before')
  const scA = await hist(s, 'c38-04-saber-changes-before')
  const mark0 = await L.notesMark(s)
  await L.display(s)
  const cols = []
  for (const [n, h] of [['142', 300], ['149', 90], ['142', 200]]) {
    await L.dspOpen(s, n); await L.dspSet(s, 'hue', h); await L.dspSave(s, 'c38-05-save-' + n + '-' + h)
    cols.push([n, h, (await L.dspRows(s)).find(r => r.num === n).boxText])
  }
  const notes = await L.notesSince(s, mark0)
  const sB = await D.bellSnap(s, 'c38-06-saber-after')
  const scB = await hist(s, 'c38-07-saber-changes-after')
  L.row('C38.2 Saber saved three colours', 'RECORD', { cols, notesDuringSaves: notes }, [])
  const same = JSON.stringify(sA && sA.lines) === JSON.stringify(sB && sB.lines) && JSON.stringify(scA) === JSON.stringify(scB)
  L.row('C38.3 EXPECTED Saber: no new bell line, nothing new in the changes window', same ? 'PASS' : 'FAIL', { bellBefore: sA && sA.lines.length, bellAfter: sB && sB.lines.length, changesBefore: scA, changesAfter: scB }, ['c38-06-saber-after-list.png', 'c38-07-saber-changes-after-AllChanges.png'])
  await L.signOut(s)
  await L.signIn(s, 'ad2')
  const hB = await D.bellSnap(s, 'c38-08-hunter-after')
  const chB = await hist(s, 'c38-09-hunter-changes-after')
  const sameH = JSON.stringify(hA && hA.lines) === JSON.stringify(hB && hB.lines) && JSON.stringify(chA) === JSON.stringify(chB)
  L.row('C38.4 EXPECTED Hunter: no new bell line, nothing new in the changes window', sameH ? 'PASS' : 'FAIL', { bellBefore: hA && hA.lines.length, bellAfter: hB && hB.lines.length, unreadAfter: hB && hB.lines.filter(l => l.unread).length, changesBefore: chA, changesAfter: chB }, ['c38-08-hunter-after-list.png', 'c38-09-hunter-changes-after-AllChanges.png'])
  await L.signOut(s)
}
if (L.want('c40') && !D.PH) {
  const p = await L.profile({ size: D.SIZE }); const s = await L.win(p)
  await D.mkWorld(s, { k142: false, n150: false })
  await L.signIn(s, 'ad')
  L.say('  saber remark (so the edit history holds something)', await D.remark(s, ' ZQ40'))
  await L.display(s)
  await L.dspOpen(s, 142); await L.dspSet(s, 'hue', 300); await L.dspSave(s)
  await L.dspOpen(s, 149); await L.dspSet(s, 'hue', 90); await L.dspSave(s)
  const before = (await L.dspRows(s)).map(r => [r.num, r.boxText])
  L.row('C40.0 colours saved', 'RECORD', { before })
  await L.adminCat(s, 'Data'); await L.shot(s, 'c40-01-data')
  const info = await s.page.evaluate(() => ({ selects: [...document.querySelectorAll('#page-admin select')].filter(b => b.getBoundingClientRect().width > 1).map(b => ({ id: b.id, opts: [...b.options].map(o => o.textContent.trim()) })), btns: [...document.querySelectorAll('#page-admin button')].filter(b => b.getBoundingClientRect().width > 1 && /Clear/.test(b.textContent)).map(b => ({ id: b.id, t: b.textContent.trim(), dis: b.disabled })) }))
  L.row('C40.1 the clear controls as they stand', 'RECORD', info, ['c40-01-data.png'])
  /* pick a date in each section with the app's own calendar (the 31st of this month) */
  const picked = []
  for (const id of ['#admWipeDate', '#admLogDate']) {
    await L.press(s, id, null, 600)
    const loc = s.page.getByText('31', { exact: true }).filter({ visible: true })
    const day = await loc.count()
    if (day) { await loc.last().click(); await L.sleep(500) }
    picked.push({ id, day: !!day, text: await s.page.evaluate(id => document.querySelector(id)?.textContent.trim(), id) })
  }
  await L.shot(s, 'c40-02-dates-picked')
  L.row('C40.2 a date picked in each section; Clear lit or greyed', 'RECORD', { picked, btns: await s.page.evaluate(() => [...document.querySelectorAll('#page-admin button')].filter(b => b.getBoundingClientRect().width > 1 && /Clear/.test(b.textContent)).map(b => [b.textContent.trim(), b.disabled])) }, ['c40-02-dates-picked.png'])
  /* press whichever Clear is lit, with a confirm picture; answer the app's own question */
  let pressed = []; const pressedNote = []
  for (let i = 0; i < 2; i++) {
    const idx = await s.page.evaluate(i => { const bs = [...document.querySelectorAll('#page-admin button')].filter(b => b.getBoundingClientRect().width > 1 && /Clear/.test(b.textContent)); const b = bs[i]; if (!b || b.disabled) return null; document.querySelectorAll('[data-d3clr]').forEach(e => e.removeAttribute('data-d3clr')); b.setAttribute('data-d3clr', '1'); return b.textContent.trim() }, i)
    if (!idx) { pressed.push({ i, lit: false }); continue }
    const vis = () => s.page.evaluate(() => [...document.querySelectorAll('button')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.textContent.replace(/\s+/g, ' ').trim()))
    const was = await vis()
    await L.press(s, '[data-d3clr="1"]', 'c40-03-clear' + i, 700)
    const nowB = await vis()
    pressedNote.push(await L.note(s))
    const q = nowB.filter(t => !was.includes(t))
    const yes = await s.page.evaluate(() => { const bs = [...document.querySelectorAll('button')].filter(b => b.getBoundingClientRect().width > 1 && /^(clear|delete|remove|yes|confirm|ok)/i.test(b.textContent.trim()) && !/cancel/i.test(b.textContent) && !/^Clear (old clutter|edit history)/.test(b.textContent.trim())); if (!bs.length) return null; document.querySelectorAll('[data-d3yes]').forEach(e => e.removeAttribute('data-d3yes')); bs[0].setAttribute('data-d3yes', '1'); return bs[0].textContent.trim() })
    let after = null
    if (yes) { await L.press(s, '[data-d3yes="1"]', 'c40-03-confirm' + i, 900); after = await L.note(s) }
    pressed.push({ i, label: idx, question: q, confirmedWith: yes, noteAfter: after })
  }
  const again = await s.page.evaluate(() => document.getElementById('admLog')?.textContent.trim())
  let secondNote = null
  if (/Tap again/.test(again || '')) { await L.press(s, '#admLog', 'c40-03-clear1-again', 900); secondNote = await L.note(s) }
  L.row('C40.3 a Clear pressed where it was lit', 'RECORD', { pressed, noteRightAfterEachPress: pressedNote, editHistoryButtonBeforeSecondTap: again, noteAfterSecondTap: secondNote, editHistoryButtonNow: await s.page.evaluate(() => document.getElementById('admLog')?.textContent.trim()) })
  await s.page.reload(); await s.page.waitForSelector('#luser, #page-admin, #vWeek .day', { timeout: 30000 }); await L.sleep(600)
  if (await L.shown(s, '#luser')) await L.signIn(s, 'ad')
  await L.display(s); await L.shot(s, 'c40-04-display-after')
  const after = (await L.dspRows(s)).map(r => [r.num, r.boxText])
  L.row('C40.4 RECORD whether his colours survive the clean-ups (reload, Display)', 'RECORD', { before, after, same: JSON.stringify(before) === JSON.stringify(after) }, ['c40-04-display-after.png'])
  await L.signOut(s)
}
await L.finish()
