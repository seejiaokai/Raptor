// c344-b-w10 v1 (walker B, 11 Dec 26) — W10: "Discard what you typed?" over Display (desktop). Calendar (Inputs gear -> "Calendar…") up, Admin -> Display, "Add a holiday" two boxes typed, 149 slid, the pick.
//   node scripts/handpass/c344/c344-b-w10.mjs --dist <build> --out <folder>
const { A, make151, look, base, quiet, slide, judgeStays, judgeDropped, doorPick, sleep, say, shot, press, shown } = await import('./c344-b-lib.mjs')
const { row, check } = A
A.lot('w10', 'c344-b-w10 v1')
const t = 'D'
const p = await A.profile(); const s = await A.win(p)
await A.signIn(s, 'ad')
await A.display(s)           // Display first: the Calendar window would cover Admin's list of pages
await A.go(s, 'inputs')
await press(s, '#inGear', 'w10-gear', 600)
await press(s, '[data-testid="iset-days"]', 'w10-calendar-door', 800)
const calUp = await shown(s, '[data-testid="win-days"]')
row('W10 setup — the Calendar window is up', calUp ? 'RECORD' : 'NOT WALKED', { calUp })
if (!calUp) { await A.finish(); process.exit(0) }
await A.go(s, 'admin')
/* the window dragged by its title to the foot of the screen, off the Display rows */
const wb = await A.boxOf(s, '[data-testid="win-days"]')
const x0 = wb.x + 28, y0 = wb.y + 22
await s.page.mouse.move(x0, y0); await s.page.mouse.down()
for (let i = 1; i <= 12; i++) { await s.page.mouse.move(x0, y0 + 42 * i); await sleep(30) }
await s.page.mouse.up(); await sleep(400)
say('window now', JSON.stringify(await A.boxOf(s, '[data-testid="win-days"]')))
await A.display(s)
await shot(s, 'w10-display-with-calendar')
const calStill = await shown(s, '[data-testid="win-days"]'); const onDisp = (await look(s)).onDisplay
row('W10 setup — Admin -> Display with the Calendar still up', 'RECORD', { calStill, onDisplay: onDisp })
const saved = await base(s)
/* the Holidays side: on a desktop both parts are drawn; "+ Add" opens "Add a holiday" */
await press(s, '[data-testid="hol-add"]', 'w10-hol-add', 700)
const formUp = await shown(s, '[data-testid="win-holiday"]')
if (!formUp) { row('W10 setup — "Add a holiday" form', 'NOT WALKED', { formUp }); await A.finish(); process.exit(0) }
await press(s, '[data-testid="hol-name"]', null, 200); await s.page.keyboard.type('Test Day', { delay: 40 }); await press(s, '[data-testid="hol-short"]', null, 200); await s.page.keyboard.type('TD', { delay: 40 })
await shot(s, 'w10-hol-typed')
/* 149 slid: the Display row may lie under the windows — scrolled into view by press */
const l = await slide(s, 'w10-slid', { hue: 200 })
const vals = await s.page.evaluate(() => [document.querySelector('[data-testid="hol-name"]')?.value, document.querySelector('[data-testid="hol-short"]')?.value])
row('W10 premise — the holiday form typed, 149 slid', l.open === '149' && l.saveLit ? 'RECORD' : 'NOT WALKED', { open: l.open, saveLit: l.saveLit, hue: l.hue, holiday: vals })
if (process.argv.includes('--cal')) {
  /* calibration: the holiday form's own ✕ with the same two boxes typed — does "Discard what you typed?" show for this premise? */
  await press(s, '[data-testid="win-holiday"] .win-x', 'w10cal-x-press', 700)
  const c = await s.page.evaluate(() => { const e = document.querySelector('[data-testid="discard-card"]'); return e && e.getBoundingClientRect().width > 1 ? e.textContent.replace(/\s+/g, ' ').trim() : null })
  row('W10 calibration — the form\'s ✕ with two boxes typed', 'RECORD', { card: c })
  await A.finish(); process.exit(0)
}
await quiet(s); let m = await A.notesMark(s)
await doorPick(s, 149, 'w10-pick-press')
await sleep(700)
const card = await s.page.evaluate(() => { const c = document.querySelector('[data-testid="discard-card"]'); return c && c.getBoundingClientRect().width > 1 ? c.textContent.replace(/\s+/g, ' ').trim() : null })
await shot(s, 'w10-card')
let st = await look(s)
check('W10 the card names the holiday only, never Display, and nothing has gone yet', !!card && /holiday/i.test(card) && !/display|colour|squadron colours/i.test(card) && st.picked === '142', { card, picked: st.picked, open: st.open, hue: st.hue })
/* Keep editing */
await press(s, '[data-testid="discard-stay"]', 'w10-keep-press', 700)
st = await look(s)
const vals2 = await s.page.evaluate(() => [document.querySelector('[data-testid="hol-name"]')?.value, document.querySelector('[data-testid="hol-short"]')?.value])
const formStill = await shown(s, '[data-testid="win-holiday"]')
await shot(s, 'w10-after-keep')
check('W10 Keep editing: the holiday form AND the slide both as they stood, no pick', formStill && vals2[0] === vals[0] && vals2[1] === vals[1] && st.open === '149' && st.hue === 200 && st.picked === '142', { form: formStill, vals: vals2, open: st.open, hue: st.hue, picked: st.picked, card: st.card })
/* again, Discard */
await quiet(s); m = await A.notesMark(s)
await doorPick(s, 149, 'w10-pick2-press'); await sleep(600)
await shot(s, 'w10-card2')
await press(s, '[data-testid="discard-go"]', 'w10-discard-press', 900)
const j = await judgeDropped(s, saved, m)
const formGone = !(await shown(s, '[data-testid="win-holiday"]'))
await shot(s, 'w10-after-discard')
check('W10 Discard: the holiday form gone, the slide gone, the pick through', formGone && j.ok && j.l.picked === '149', { formGone, why: j.why, picked: j.l.picked, notes: j.notes })
await A.finish()
