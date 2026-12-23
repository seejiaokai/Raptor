import * as I from './lib.mjs'
/* the programme row's people box with a name in it: how near the name can a finger land and still arm the row */
await I.run('v2b', ['cr', 'wk'], async (w, k) => {
  await I.show(w, 'board', 0)
  const arm = () => w.page.evaluate(() => ({ armed: (window.ARM && window.ARM.key) || null, lit: [...new Set([...document.querySelectorAll('#schedBoard .puck.sel')].map(e => window.PEOPLE[e.dataset.person].cs))] }))
  for (const px of [3, 8, 14, 20, 30, 50]) {
    const loc = I.L(w, '#schedBoard [data-fill="a:0.1.+"]'), puck = I.L(w, '#schedBoard [data-slot="a:0.1.0"]')
    await I.centre(w, loc); await I.sleep(500)
    const b = await loc.boundingBox(), p = await puck.boundingBox(), gap = p.x + p.width - b.x + px
    try {
      const hit = await I.press(w, loc, { fx: gap / b.width, noscroll: true }), a = await arm()
      I.rec(`V2b ${I.TAG}${k} ${px}px beside Warden, box ${Math.round(b.width)}x${Math.round(b.height)} (${hit})`, a)
      if (px === 8) await I.shot(w, `v2-${k}-programme-8px-beside-the-name`)
      if (a.armed) { await I.press(w, w.page.locator('.ros-arm button').locator('visible=true').first(), { noscroll: true }); await I.sleep(400); const t = w.page.locator('.ros-tab').locator('visible=true').last(); if ((await t.boundingBox()).x < 250) { await I.press(w, t, { noscroll: true, fy: .3 }); await I.sleep(400) } }
      else if (a.lit.length) { await I.press(w, puck.locator('.puck')); await I.sleep(300) }
      const c = await arm(); if (c.armed || c.lit.length) I.rec('left over', c)
    } catch (e) { I.rec(`V2b ${k} ${px}px`, String(e.message).slice(0, 120)) }
  }
  await I.press(w, '#schedBoard [data-fill="a:0.0.+"]', { pic: `v2-${k}-empty-programme-row` }); I.check(`V2 ${k} board, SODB's empty people box`, await arm(), { armed: 'a:0.0.+', lit: [] })
})
