import * as I from './lib.mjs'
const RUBAD = n => `RU: reporting line ${n} has no recognised clock. Check the time.`
const C = [ // name, how typed, stored, bold, in at, note
  ['RU 10 under VL', ['VL IN TIME 09:00', 'RU IN TIME 10'], ['VL IN TIME 09:00', 'RU IN TIME 10'], ['09:00', ''], ['09:00', null], RUBAD(2)],
  ['RU 10 above VL', ['RU IN TIME 10', 'VL IN TIME 09:00'], ['RU IN TIME 10', 'VL IN TIME 09:00'], ['', '09:00'], ['09:00', null], RUBAD(1)],
  ['RU IN TIME over 10', ['VL IN TIME 09:00', 'RU IN TIME', '10'], null, null, ['09:00', null], RUBAD(2)],
  ['RU 10H', ['VL IN TIME 09:00', 'RU IN TIME 10H'], ['VL IN TIME 09:00', 'RU IN TIME 10H'], ['09:00', ''], ['09:00', null], RUBAD(2)],
  ['RU 9', ['VL IN TIME 09:00', 'RU IN TIME 9'], ['VL IN TIME 09:00', 'RU IN TIME 9'], ['09:00', ''], ['09:00', null], RUBAD(2)],
  ['RU 10 alone', 'RU IN TIME 10', ['RU IN TIME 10'], [''], [null, null], RUBAD(1)],
  ['2 SHIPS alone', 'VL IN TIME 2 SHIPS', ['VL IN TIME 2 SHIPS'], [''], [null, null], ''],
  ['2 SHIPS under a timed line', ['RU IN TIME 10:00', 'VL IN TIME 2 SHIPS'], null, null, null, '']]
await I.run('v4', ['desk', 'wk', 'cr'], async (w, k) => {
  const list = () => w.page.evaluate(() => [...new Set([...document.querySelectorAll('body *')].filter(e => !e.closest('.intimes') && !e.children.length && /no recognised clock/.test(e.textContent)).map(e => e.textContent.trim()))])
  const listAny = () => w.page.evaluate(() => { const s = JSON.stringify(window.WARN || {}) || ''; return (s.match(/[A-Z]+: reporting line \d has no recognised clock[^"]*/g) || []).filter((x, i, a) => a.indexOf(x) === i) })
  const look = async s => { const r = await I.read(w, s); return { stored: r.stored, bold: r.bold, at: await I.inAt(w), note: r.note, same: JSON.stringify(r.drawn) === JSON.stringify(r.stored) } }
  for (const s of (process.env.SURF || 'week,board').split(',')) {
    for (const [ci, [n, rows, stored, bold, at, note]] of C.entries()) {
      const id = `V4 ${k} ${s} ${n}`, lv = k === 'desk' && ci % 2 ? 'blank' : 'Enter'
      await I.mon1(w, s, 'START 08:00'); await I.typeLine(w, s, 0, 0, 0, rows, lv); if (lv === 'Enter') await I.sleep(150)
      const g = await look(s)
      if (stored) I.check(id, g, { stored, bold, at, note, same: true }); else { I.rec(id, g); I.check(id + ' note and in-time', [g.note, at ? g.at : null], [note, at]) }
      I.check(id + ' the warnings say the same', await listAny(), note ? [note] : [])
      if (ci === 0) { if (s === 'board' && w.phone) await I.press(w, w.page.locator('#schedBoard', {}).getByText(/issues/).locator('visible=true').first()).catch(() => {}); I.rec(id + ' words on the page outside the box', await list()); await I.shot(w, `v4-${k}-${s}-list`) }
      if ([0, 2, 5, 6].includes(ci)) await I.shotAround(w, `v4-${k}-${s}-${n.replace(/\W+/g, '-')}`, I.lineSel(s, 0, 0, 0), 60, 110)
      if (note) {   // put right
        const ix = g.stored.findIndex(x => /RU IN TIME/.test(x)), others = g.stored.length
        await I.press(w, I.lineSel(s, 0, 0, ix)); await I.key(w, 'Control+A'); await w.page.keyboard.type('RU IN TIME 1000'); await I.sleep(120)
        const during = (await I.read(w, s)).note; await I.key(w, 'Enter'); await I.sleep(400); const f = await look(s)
        I.check(id + ' put right', { during, note: f.note, at: f.at, bold: f.bold[ix], line: f.stored[ix], n: f.stored.length, warn: await listAny() }, { during: '', note: '', at: [n === 'RU 10 alone' ? null : '09:00', '10:00'], bold: '10:00', line: 'RU IN TIME 10:00', n: others, warn: [] })
        await I.undoB(w, s); I.check(id + ' Undo brings the note back', (await look(s)).note, note); await I.redoB(w, s); I.check(id + ' Redo', (await look(s)).note, '')
      }
      // RU typed in a line of its own through "+ In-time"
      if (ci === 0) {
        await I.mon1(w, s, 'VL IN TIME 09:00'); await I.press(w, `${I.root(s)} [data-itadd="0|0"]`); I.rec(id + ' caret after + In-time', await I.active(w))
        await I.key(w, 'Control+A'); await w.page.keyboard.type('RU IN TIME 10'); await I.key(w, 'Enter'); await I.sleep(400)
        I.check(`V4 ${k} ${s} RU 10 in a line of its own`, await look(s), { stored: ['VL IN TIME 09:00', 'RU IN TIME 10'], bold: ['09:00', ''], at: ['09:00', null], note: RUBAD(2), same: true })
        await I.reload(w); await I.show(w, s, 0); I.check(`V4 ${k} ${s} after a reload`, (await look(s)).note, RUBAD(2))
      }
    }
  }
})
