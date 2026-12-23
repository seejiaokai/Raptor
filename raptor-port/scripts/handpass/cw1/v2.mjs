import * as I from './lib.mjs'
const fn = s => s.replace(/\W+/g, '-')
await I.run('v2', ['wk', 'cr', 'desk'], async (w, k) => {
  const arm = () => w.page.evaluate(() => ({ armed: (window.ARM && window.ARM.key) || null, lit: [...new Set([...document.querySelectorAll('#schedBoard .puck.sel, #eWeek .puck.sel')].map(e => e.dataset.person))].slice(0, 4) }))
  const drop = async s => {
    await I.sleep(500); const was = (await arm()).armed; if (!was) return
    if (w.phone) {
      await I.press(w, w.page.locator('.ros-arm button').locator('visible=true').first(), { noscroll: true })
      await I.sleep(400); const t = w.page.locator('.ros-tab').locator('visible=true').last()
      if ((await t.boundingBox()).x < 250) { await I.press(w, t, { noscroll: true, fy: .3 }); await I.sleep(400) }
    }
    else await I.press(w, `${I.root(s)} [data-slot="${was}"], ${I.root(s)} [data-fill="${was}"]`, { fx: .5 })
    await I.sleep(400); const a = await arm(); if (a.armed || a.lit.length) I.rec('NOT PUT DOWN', a)
  }
  const name = async (s, who) => { await I.press(w, w.page.locator(`${s === 'week' ? '#eRoster' : '#sbRoster'} .rpuck[data-person]:visible`, { hasText: who }).first()) }
  const jet = () => w.page.evaluate(() => { const a = window.DAYS[0].waves[0].formations[2].aircraft[0]; return [a.p, a.w].map(x => x && window.PEOPLE[x].cs) })
  await I.show(w, 'board', 0); await I.press(w, '#schedBoard [data-gline="0.0"]')
  await I.press(w, '#schedBoard [data-slot="0.0.2.0.p"]'); await name('board', 'Havoc'); I.check(`V2 ${k} Havoc in the front seat`, await jet(), ['Havoc', ''])
  const seats = [['flying line RCP', '0.0.2.0.w'], ['sim RCP', 's:0.oft.3.w'], ['sim extra seat', 's:0.oft.0.x0'], ['sim list seat', 's:0.amt.1.pax.8']]
  const spots = [['middle', .5, .5], ['edge by the name', .05, .5], ['foot', .3, .92]]
  for (const [n, key] of seats) for (const [where, fx, fy] of spots) {
    const f = fn(`v2-${k}-board-${n}-${where}`)
    const hit = await I.press(w, `#schedBoard [data-slot="${key}"]`, { fx, fy, ...(where === 'edge by the name' ? { pic: f } : {}) })
    I.check(`V2 ${k} board ${n} ${where} (${hit})`, await arm(), { armed: key, lit: [] }); if (where === 'edge by the name') await I.shot(w, f)
    await drop('board')
  }
  const cell = await w.page.evaluate(() => {
    const s = [...document.querySelectorAll('#schedBoard [data-slot="a:0.1.0"]')].find(e => e.getClientRects().length), c = s.closest('[data-fill]') || s.parentElement, b = c.getBoundingClientRect(), p = s.getBoundingClientRect()
    return { fill: c.dataset.fill || null, html: c.outerHTML.slice(0, 120), w: b.width, right: p.right - b.left }
  })
  I.rec(`V2 ${k} programme cell`, cell)
  if (cell.fill) {
    const hit = await I.press(w, `#schedBoard [data-fill="${cell.fill}"]`, { fx: (cell.right + 8) / cell.w, pic: `v2-${k}-board-programme` })
    I.check(`V2 ${k} board programme row, just beside its name (${hit})`, await arm(), { armed: cell.fill, lit: [] }); await I.shot(w, `v2-${k}-board-programme`); await drop('board')
  }
  await I.show(w, 'week', 0)
  for (const [where, fx, fy] of spots) {
    const f = fn(`v2-${k}-week-${where}`)
    const hit = await I.press(w, '#eWeek [data-slot="0.0.2.0.w"]', { fx, fy, ...(where === 'edge by the name' ? { pic: f } : {}) })
    I.check(`V2 ${k} week flying line RCP ${where} (${hit})`, await arm(), { armed: '0.0.2.0.w', lit: [] }); if (where === 'edge by the name') await I.shot(w, f)
    if (where !== 'foot') await drop('week')
  }
  await name('week', 'Dash'); I.check(`V2 ${k} the name pressed goes in the seat`, await jet(), ['Havoc', 'Dash'])
  await I.undoB(w, 'week'); I.check(`V2 ${k} Undo`, await jet(), ['Havoc', '']); await I.redoB(w, 'week'); I.check(`V2 ${k} Redo`, await jet(), ['Havoc', 'Dash'])
  await I.reload(w); I.check(`V2 ${k} after a reload`, await jet(), ['Havoc', 'Dash'])
  await I.show(w, 'board', 0); await I.press(w, '#schedBoard [data-slot="0.0.0.0.p"] .puck'); I.rec(`V2 ${k} control, a name tapped is lit`, await arm())
})
