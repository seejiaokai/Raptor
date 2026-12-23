import * as I from './lib.mjs'
await I.run('x3', ['cr'], async (w, k) => {
  await I.show(w, 'board', 0); await I.press(w, '#schedBoard [data-gline="0.0"]')
  await I.press(w, '#schedBoard [data-slot="0.0.2.0.p"]'); await I.shot(w, 'x3-armed')
  const p = w.page.locator('#sbRoster .rpuck[data-person]:visible', { hasText: 'Havoc' }).first()
  I.rec('count', await p.count()); await I.press(w, p); await I.shot(w, 'x3-filled')
  I.rec('ac', await w.page.evaluate(() => window.DAYS[0].waves[0].formations[2].aircraft[0]))
  await I.press(w, '#schedBoard [data-slot="0.0.2.0.w"]'); await I.shot(w, 'x3-w'); I.rec('arm', await w.page.evaluate(() => window.ARM))
  I.rec('open', await w.page.evaluate(() => [...document.querySelectorAll('#schedBoard *')].filter(e => /AIRCREW/i.test(e.textContent) && e.children.length < 3 && e.getClientRects().length).map(e => e.outerHTML.slice(0, 200)).slice(0, 5)))
})
