// c344-b-w16 v1 (walker B, 11 Dec 26) — W16: the plain-user round. Saber: Admin -> Display; 149 slid and NOT saved; every way out (Escape, the row again, another row, another Admin page,
// Logout + sign-in, a reload) and each of the five doors (pick, view switch, a bell line, Undo, Redo); after each the real bell is opened and read against the last save.
//   node scripts/handpass/c344/c344-b-w16.mjs --size=P|D --dist <build> --out <folder>
const { A, make151, look, base, quiet, slide, judgeDropped, doorPick, doorView, doorUndo, doorRedo, doorLine, sleep, say, shot, press, shown } = await import('./c344-b-lib.mjs')
const { row, check } = A
const only = (process.argv.find(a => a.startsWith('--size=')) || '--size=P').slice(7)
A.lot('w16' + only, 'c344-b-w16 v1')
const size = only === 'P' ? A.PHONE : A.DESK; const t = only
const p = await A.profile({ size }); let s = await A.win(p)
await A.signIn(s, 'ad')
const u = await make151(s, `${t}w16`)
await A.setAccess(s, 'Hunter', 149, 'plan')
/* a holiday line for Saber's bell, if the Calendar can be reached on this device */
let lineMade = false
{
  const made = await A.fileInput(s, '2026-12-14', 'dj', 'Training')
  await A.go(s, 'inputs')
  const gear = await press(s, '#inGear', null, 600); const door = gear && await press(s, '[data-testid="iset-days"]', `${t}w16-cal`, 800)
  if (door && await shown(s, '[data-testid="win-days"]')) {
    if (s.phone && await shown(s, '[data-testid="days-tab-holidays"]')) await press(s, '[data-testid="days-tab-holidays"]', null, 500)
    if (await press(s, '[data-testid="hol-add"]', null, 700)) {
      await press(s, '[data-testid="hol-name"]', null, 200); await s.page.keyboard.type('Walk Day', { delay: 40 })
      const ok = await s.page.evaluate(() => { const b = [...document.querySelectorAll('[data-testid="hol-dates"] button')].find(b => b.getBoundingClientRect().width > 1 && b.textContent.trim() === '14'); if (!b) return false; b.setAttribute('data-c344d', '1'); return true })
      if (ok) { await press(s, '[data-c344d="1"]', null, 400); await press(s, '[data-testid="hol-save"]', `${t}w16-hol-saved`, 1000) }
    }
    for (const x of ['[data-testid="win-holiday"] .win-x', '[data-testid="win-days"] .win-x']) if (await shown(s, x)) await press(s, x, null, 500)
  }
  await A.display(s)
  await A.bellOpen(s); await A.showSet(s, { '142': true, '149': true }); const b = await A.bellRead(s); await A.bellClose(s)
  lineMade = !!(b && b.lines.some(l => /OIL answer/i.test(l.words)))
  row(`${t} W16 setup — 151 made, Hunter given Plan of 149, input filed (${JSON.stringify(made)}), holiday line in Saber's bell`, 'RECORD', { lineMade, lines: b && b.lines.map(l => l.words) })
}
await A.display(s)
const saved = await base(s)
row(`${t} W16 the colour last saved of 149`, 'RECORD', saved)

async function bellAgrees(tag) {
  await A.bellOpen(s); await A.showSet(s, { '142': true, '149': true })
  const b = await A.bellRead(s); await shot(s, `${t}w16-${tag}-bell`, '[data-testid="bell-list"]')
  const x = b && b.show.find(q => q.t === '149'); const lines149 = b ? b.lines.filter(l => l.num && l.num.t === '149').map(l => l.num.color) : []
  await A.bellClose(s)
  return { show149: x && x.color, on: x && x.on, lines149 }
}
async function afterLeave(tag, m, extra = {}) {
  if (!(await look(s)).onDisplay) await A.display(s)
  const j = await judgeDropped(s, saved, m)
  await shot(s, `${t}w16-${tag}-display`)
  const bell = await bellAgrees(tag)
  const bellOk = bell.on && bell.show149 === saved.sw && bell.lines149.every(c => c === saved.sw)
  const pv = (await look(s)).pv149
  /* the Undo's / Redo's OWN note ("Undid: …") is the door's, not a note about the slide: it alone is allowed there */
  const ownOnly = j.why.length === 1 && j.why[0].startsWith('notes:') && j.notes.length > 0 && j.notes.every(n => /^(Undid|Redid):/.test(n))
  check(`${t} W16 ${tag}: the slide dropped silently, Display, the preview and the real bell all on the last save`, (j.ok || ownOnly) && bellOk && pv === saved.pv, { why: j.why, bell, pv, savedPv: saved.pv, notes: j.notes, ...extra })
}
async function fresh(tag) { const l = await slide(s, `${t}w16-${tag}`, { hue: 200 }); await quiet(s); return A.notesMark(s) }

/* the ways out */
{ let m = await fresh('escape'); await s.page.keyboard.press('Escape'); await sleep(500); const l = await look(s); row(`${t} W16 Escape with the slide standing (RECORD)`, 'RECORD', { rowOpen: l.open, hue: l.hue, saveLit: l.saveLit }); await shot(s, `${t}w16-escape-after`)
  if (l.open) { row(`${t} W16 Escape did not leave: the slide still stands on Display`, 'RECORD', { open: l.open }) } await afterLeave('escape', m) }
{ let m = await fresh('row-again'); await A.dspOpen(s, 149, `${t}w16-row-again-press`); await afterLeave('row-again', m) }
{ let m = await fresh('other-row'); await A.dspOpen(s, 142, `${t}w16-other-row-press`); const l = await look(s); row(`${t} W16 another row opened while 149 slid (RECORD)`, 'RECORD', { open: l.open, anyOpen: l.anyOpen }); await A.dspOpen(s, 142); await afterLeave('other-row', m) }
{ let m = await fresh('other-page'); await A.users(s); await shot(s, `${t}w16-other-page`); await A.display(s); await afterLeave('other-page', m) }
{ let m = await fresh('logout'); await A.signOut(s); await A.signIn(s, 'ad'); await A.display(s); await afterLeave('logout-signin', m) }
{ let m = await fresh('reload'); await s.page.reload(); await s.page.waitForSelector('#luser, #vWeek .day, #page-admin', { timeout: 30000 }); await sleep(1200); if (await shown(s, '#luser')) await A.signIn(s, 'ad'); await A.display(s); await afterLeave('reload', m) }

/* the five doors */
{ let m = await fresh('d-pick'); await doorPick(s, 149, `${t}w16-d-pick-press`); await sleep(500); await afterLeave('door-pick', m); await A.pick(s, 142); await A.display(s) }
{ let m = await fresh('d-view'); await doorView(s, `${t}w16-d-view-press`); await sleep(500); await doorView(s); await sleep(700); await A.display(s); await afterLeave('door-view-switch-and-back', m) }
if (lineMade) { let m = await fresh('d-line'); await doorLine(s, /OIL answer/i, `${t}w16-d-line-press`); await sleep(800); await afterLeave('door-bell-line', m, { windows: await A.where(s) }) }
else row(`${t} W16 the bell-line door`, 'NOT WALKED', { reason: 'no holiday line could be made on this device' })
await A.setAccess(s, 'Kestrel', 142, 'plan'); await A.display(s)
{ let m = await fresh('d-undo'); const ut = await A.undoTitle(s); await doorUndo(s, `${t}w16-d-undo-press`); await sleep(500); const w = await A.where(s); await A.display(s); await afterLeave('door-undo', m, { undo: ut, landed: w }) }
{ let m = await fresh('d-redo'); const rt = await A.redoTitle(s); await doorRedo(s, `${t}w16-d-redo-press`); await sleep(500); const w = await A.where(s); await A.display(s); await afterLeave('door-redo', m, { redo: rt, landed: w }) }
await A.finish()
