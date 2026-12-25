import * as L from './lib.mjs'
const w = process.argv[2]
L.begin('s12-' + w)
await L.base()
const V = '#eWeek [data-itline="0|0|0"]'
const touch = w.includes('touch')
await L.one(w, async p => {
  await L.tapInto(p, V); await p.keyboard.press('Control+A')
  if (w.startsWith('rows')) { await p.keyboard.type('VL IN TIME 0900'); await p.keyboard.press('Shift+Enter'); await p.keyboard.type('RU IN TIME 0930') } else await p.keyboard.type('VL IN TIME 0900')
  await L.pic(p, 'held')
  /* to Sunday by the wheel, the caret left where it is */
  await p.mouse.move(700, 600); const px = () => p.evaluate(() => Math.round(document.querySelector('#eWeek .day.peek').getBoundingClientRect().left)); for (let i = 0; i < 60 && (await px()) > 750; i++) { await p.keyboard.down('Shift'); await p.mouse.wheel(0, 200); await p.keyboard.up('Shift'); await p.waitForTimeout(25) } await L.still(p)
  L.log('   caret after the wheel', await L.caret(p), 'saved yet', !(await L.at(p, '#undoBtn').isDisabled())); await L.pic(p, 'sunday')
  if (w.startsWith('rows')) { /* another window and back: the browser says the window lost and regained the focus */
    await p.cdp?.send('Emulation.setFocusEmulationEnabled', { enabled: false }).catch(() => {}); const q = await p.context().newPage(); await q.goto('about:blank'); await q.bringToFront(); await q.waitForTimeout(500); L.log('   away: page has focus', await p.evaluate(() => document.hasFocus()), 'caret', await L.caret(p)); await p.bringToFront(); await p.waitForTimeout(500); L.log('   back: caret', await L.caret(p)) }
  const peek = p.locator('#eWeek .day.peek .day-head').first(); L.log('   the pale day is drawn', await peek.isVisible(), JSON.stringify(await peek.boundingBox()))
  const s = await p.evaluate(() => { for (let y = 250; y < 800; y += 10) for (let x = 300; x < 1100; x += 20) { const e = document.elementFromPoint(x, y); if (e && e.closest('.day.peek')) return [x + 15, y + 8] } }); L.log('   pressed at', s); if (touch) await p.touchscreen.tap(...s); else await p.mouse.click(...s)
  await p.waitForTimeout(800); await L.still(p); L.log('   one press: on', await L.mon(p), 'caret', await L.caret(p)); await L.pic(p, 'landed')
  const d = await L.land(p, '20'); L.check(/Jul 20/.test(await L.mon(p)) && !d.length, 'one press loads 20 Jul, as it always was', d)
  const r = await L.both(p, 'x'); const it = L.itOnly(r['13'])
  L.check(!r['20'].length && r.kept && it[0].includes('«VL IN TIME 09:00»') && (w.startsWith('rows') ? it.some(x => x.includes('RU IN TIME 09:30')) : it.length === 1), 'saved on 13 Jul alone', it)
}, { phone: false, touch })
await L.closeAll()
