/* step 9: the time typed on Edit Schedule's week, the seat pressed on the board; then the other way round. Also TBC on the week */
import * as L from './act.mjs'
await L.run('step 9', async (p, T) => {
  const D = 1
  await L.board(p, D); const g = await L.addWave(p, D, 'sc'), S = L.seat(D, g, 1, 0, 'p')
  const cell = k => `#eWeek [data-txt="ff:${D}.${g}.1.${k}"]`, WS = `#eWeek [data-slot="${D}.${g}.1.0.p"]`
  const mid = async s => { await L.vis(p, s).evaluate(e => e.scrollIntoView({ block: 'center', inline: 'center' })); await L.sleep(900) }
  const wpress = async s => { await mid(s); const b = await L.vis(p, s).boundingBox(), x = b.x + b.width / 2, y = b.y + b.height / 2; p.phone ? await p.touchscreen.tap(x, y) : await p.mouse.click(x, y); await L.sleep(400) }
  const wtype = async (k, v) => {
    await wpress(cell(k)); await p.keyboard.press('Control+A'); await p.keyboard.press('Backspace'); if (v) await p.keyboard.type(v)
    const h = `#eWeek .day[data-day="${D}"] .daydate, #eWeek [data-day="${D}"] h2, #eWeek [data-day="${D}"] .dhead`
    const q = await p.evaluate(s => { const c = document.querySelector(s).closest('.go'); const r = (c.querySelector('.satag') || c).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2] }, cell(k))
    p.phone ? await p.touchscreen.tap(...q) : await p.mouse.click(...q); await L.sleep(500)
    return { shows: await L.vis(p, cell(k)).innerText(), left: await p.evaluate(s => document.activeElement !== document.querySelector(s), cell(k)), note: await L.toast(p) }
  }
  await L.press(p, '#sbDone'); await L.sleep(700)
  L.log('week: B typed 0900 →', await wtype('br', '0900')); await L.pic(p, T + '9a-week-B0900')
  await L.board(p, D); await L.trySeat(p, T + '9b-board-after-week', S, 'stiff')
  L.log('board: B cleared, R 0900 →', await L.setLine(p, D, g, 1, { br: '', rl: '0900' })); await L.press(p, '#sbDone'); await L.sleep(700)
  const wr = () => p.evaluate(() => { const e = [...document.querySelectorAll('#eRoster .rpuck[data-person="stiff"]')].find(x => x.offsetWidth); if (!e) return 'not in list'; e.scrollIntoView({ block: 'center' }); return e.title + (e.classList.contains('no') ? ' [STRUCK]' : '') })
  await wpress(WS); L.log('week: the seat pressed, the list: ' + await wr()); await L.sleep(200); await L.pic(p, T + '9c-week-seat-pressed')
  const q = L.vis(p, '#eRoster .rpuck[data-person="stiff"]'); const b = await q.boundingBox(); p.phone ? await p.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2) : await p.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await L.sleep(700)
  L.log('week: seated ' + await p.evaluate(s => document.querySelector(s)?.innerText.replace(/\s+/g, ' ') + ' | ' + (document.querySelector(s + ' .puck')?.title || ''), WS) + ' · note “' + await L.toast(p) + '”'); await L.pic(p, T + '9d-week-seated')
  await L.press(p, '#undoBtn'); await L.sleep(400)
  L.log('week: after Undo the seat reads ' + await p.evaluate(s => document.querySelector(s)?.innerText, WS))
  L.log('week: R cleared →', await wtype('rl', '')); L.log('week: B typed TBC →', await wtype('br', 'TBC')); await L.pic(p, T + '9e-week-TBC')
  await wpress(WS); L.log('week: the seat pressed, the list: ' + await wr()); await L.pic(p, T + '9f-week-TBC-list')
})
