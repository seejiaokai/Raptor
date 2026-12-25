// STEP 5: a calendar note moved by drag, desktop and phone width; an input's day changed in its window, beside it
const ISO = /\d{4}-\d\d-\d\d/
const lineOf = async (p, re) => { const a = await hist(p, 'All changes', null, null); return a.lines.filter(l => re.test(l)) }
for (const size of ['desk', 'phone']) {
  const c = await world(size === 'desk' ? S.desk : S.phone, { size }); const s = await tab(c, 'saber')
  await day(s, 13); await press(s, s.getByRole('button', { name: '+ Note' }).first()); await sleep(200); await s.locator('.ic-newnote input').fill('RANGE CLOSED'); await s.locator('.ic-newnote input').press('Enter'); await sleep(400); await s.keyboard.press('Escape'); await sleep(300)
  const chip = s.locator('#inpCal [data-pid]', { hasText: 'RANGE CLOSED' }).filter({ visible: true }).first()
  if (!(await chip.count())) { ok(`5 ${size}: the note on the month`, null, 'not drawn on the month', await pic(s, `s5-${size}-month`)); await c.close(); continue }
  await chip.scrollIntoViewIfNeeded(); const to = s.locator('#inpCal [data-icday="2026-07-15"]').first(); const [x, y] = await mid(chip), tb = await to.boundingBox(); const X = tb.x + tb.width / 2, Y = tb.y + Math.min(40, tb.height / 2)
  await s.mouse.move(x, y); await s.mouse.down(); await sleep(450); await s.mouse.move(x + 6, y + 4, { steps: 3 }); await s.mouse.move(X, Y, { steps: 14 }); await sleep(250); await pic(s, `s5-${size}-dragging`); await s.mouse.up(); await sleep(700); say('note', await toast(s)); const pm = await pic(s, `s5-${size}-moved`)
  const col = await s.evaluate(() => { const e = [...document.querySelectorAll('#inpCal [data-pid]')].find(e => /RANGE/.test(e.textContent)); const r = e.getBoundingClientRect(); return [...document.querySelectorAll('#inpCal [data-icday]')].find(d => { const q = d.getBoundingClientRect(); return q.left - 3 <= r.left + 10 && q.right >= r.left + 10 && q.top <= r.top + 5 && q.bottom >= r.top + 5 })?.dataset.icday })
  if (col !== '2026-07-15') { ok(`5 ${size}: the note moved`, null, `it stands on ${col}`, pm); await c.close(); continue }
  await settleSave(s); await closeAll(s); await go(s, 'editsched'); await openAll(s, null); const all = await linesOf(s); const pl = await pic(s, `s5-${size}-line`); const l = all.filter(l => /RANGE CLOSED/.test(l.head + l.txt)), mv = l.find(x => /→|moved/i.test(x.txt)) || {}
  ok(`5 ${size}: a note moved by drag reads "Mon 13 Jul → Wed 15 Jul"`, /Mon 13 Jul\s*→\s*Wed 15 Jul/.test(mv.txt || ''), l, pl); ok(`5 ${size}: no bare date like 2026-07-15 in any line`, all.length > 0 && !all.some(x => ISO.test(x.head + x.txt)), all.filter(x => ISO.test(x.head + x.txt)).map(x => x.head + ' | ' + x.txt))
  const h = await tab(c, 'hunter'); await go(h, 'editsched'); await openAll(h, null); const hl = (await linesOf(h)).filter(l => /RANGE CLOSED/.test(l.head + l.txt)); say(`   Hunter reads`, hl); await closeAll(h)
  await closeAll(s); await undoIt(s); await openAll(s, null); say('   after Undo', (await linesOf(s)).slice(0, 3)); await closeAll(s)
  if (size === 'desk') { await newInput(s, 14, { type: 'Meeting', start: '10:00', end: '11:00', title: 'BUDGET' }).catch(e => say('input not made: ' + e.message.slice(0, 160))); await closeAll(s); await editInput(s, 14, 'BUDGET', { from: 16 }).catch(e => say('input not moved: ' + e.message.slice(0, 160))); await closeAll(s); await go(s, 'editsched'); await openAll(s, null); say('   an input moved in its window', (await linesOf(s)).filter(l => /BUDGET|Meeting/i.test(l.head + l.txt))); await pic(s, 's5-input-line'); await closeAll(s) }
  await c.close()
}
