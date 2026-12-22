/* The host's own short run for the In-time heights walk: the recipe the walkers' brief rests on. Monday, WAVE 1 (VL, RU).
   One group per run, so several run side by side: node … ith-host.mjs desk | phone | publish | fill */
import * as I from './ith-lib.mjs'
const group = process.argv[2] || 'desk'
console.log(`ith-host v1 ${group} · build ${I.bundle()}`)
const D = 0, G = 0
let code = 1
try {
  if (group === 'desk' || group === 'phone') {
    const w = await I.world({ phone: group === 'phone' })
    for (const surf of ['week', 'board']) {
      await I.show(w, surf, D)
      I.record(`${surf} at the start`, await I.state(w, surf, D, G))
      for (const [typed, stored, leave] of [
        ['500 FT', '500 FT', 'Tab'], ['FL 240', 'FL 240', 'Enter'], ['A100-250', 'A100-250', 'away'],
        ['VL 500 FT IN TIME 0900', 'VL 500 FT IN TIME 09:00', 'Tab'], ['121.500', '121.500', 'Enter'], ['0900 FT IN TIME', '09:00 FT IN TIME', 'Tab'],
        ['VL 1200 FT IN TIME', 'VL 1200 FT IN TIME', 'Tab'],
      ]) {
        await I.typeLine(w, surf, D, G, 0, typed, leave)
        const s = await I.state(w, surf, D, G)
        I.check(`${surf} "${typed}" ${leave}: stored and drawn`, [s.stored[0], s.drawn[0]], [stored, stored])
        await I.typeLine(w, surf, D, G, 0, null, 'Tab')
        const t = await I.state(w, surf, D, G)
        I.check(`${surf} "${typed}" in and out again`, [t.stored[0], t.drawn[0]], [stored, stored])
        I.record(`${surf} "${typed}" note and header`, [s.note, s.head])
        if (/^500|IN TIME/.test(typed)) await I.waveShot(w, surf, D, G, `host-${group}-${surf}-${typed.replace(/\W+/g, '_')}`)
      }
      await I.typeLine(w, surf, D, G, 0, 'FL100-250', 'Escape')
      I.check(`${surf} Escape puts the line back`, (await I.state(w, surf, D, G)).stored[0], 'VL 1200 FT IN TIME')
    }
    I.record('errors', w.errors)
    await w.browser.close()
  }
  if (group === 'publish') {
    const w = await I.world()
    await I.show(w, 'board', D)
    I.record('publish', await I.LIB.publish(w.page, D))
    await I.shot(w, 'host-publish-1')
    await I.typeLine(w, 'board', D, G, 0, 'VL 500 FT IN TIME 0900', 'Tab')
    I.record('after the change', [await I.state(w, 'board', D, G), await I.day(w, D)])
    await I.waveShot(w, 'board', D, G, 'host-publish-2')
    await I.typeLine(w, 'board', D, G, 1, '1045H: FIRST WAVE RU IN TIME + WX/NOTAMS', 'Tab')
    I.record('an ordinary change beside it', (await I.state(w, 'board', D, G)).mark)
    await I.waveShot(w, 'board', D, G, 'host-publish-2b')
    await I.undo(w); await I.undo(w)
    I.record('undo twice', await I.state(w, 'board', D, G))
    await I.waveShot(w, 'board', D, G, 'host-publish-2c-undone')
    await I.redo(w); I.check('redo', (await I.state(w, 'board', D, G)).stored[0], 'VL 500 FT IN TIME 09:00')
    await I.reload(w); await I.show(w, 'week', D)
    I.check('saved', (await I.state(w, 'week', D, G)).stored[0], 'VL 500 FT IN TIME 09:00')
    await I.waveShot(w, 'week', D, G, 'host-publish-3-week')
    I.record('errors', w.errors)
    await w.browser.close()
  }
  if (group === 'fill') {
    const w = await I.world()
    await I.show(w, 'week', D)
    I.record('start', await I.state(w, 'week', D, G))
    await I.typeLine(w, 'week', D, G, 0, 'VL 500 FT IN TIME 0900', 'Tab')
    await I.typeLine(w, 'week', D, G, 1, 'FL 240', 'Tab')
    await I.addLine(w, 'week', D, G)
    I.record('+ In-time fills', await I.state(w, 'week', D, G))
    await I.waveShot(w, 'week', D, G, 'host-fill')
    await I.dropLine(w, 'week', D, G, 2)
    I.check('taken off', (await I.state(w, 'week', D, G)).stored, ['VL 500 FT IN TIME 09:00', 'FL 240'])
    I.record('errors', w.errors)
    await w.browser.close()
  }
  code = I.tally()
} catch (e) { console.log('STOPPED ' + (e.stack || e)); I.tally() }
await I.finishWalk(code)
