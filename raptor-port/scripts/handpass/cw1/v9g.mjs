import * as I from './lib.mjs'
process.env.LIBONLY = '1'; const { signOnly } = await import('./v7.mjs')
/* how the two Changes tabs name a store */
await I.run('v9g', ['desk'], async (w, k) => {
  const p = w.page, S = '#schedBoard'
  await I.show(w, 'board', 0); await I.publish(w, 'board'); await signOnly(w, 'board')
  const chip = p.locator(`${S} [data-store$=".tk2"]:visible`).first(); I.rec('store', await chip.innerText())
  /* C's list, so that the live app is changed the same way */
  await I.press(w, `${S} [data-stcfg="0.0.0.0"]`); await I.press(w, '.stmenu [data-cfg="tk2"]', { noscroll: true }); await I.pressAt(w, 5, 300); await I.sleep(300)
  await I.press(w, `${S} .dpendbtn`)
  for (const t of ['All changes', 'To go out']) { await I.press(w, p.locator('.chgwin .win-tab', { hasText: t }).first(), { noscroll: true }); I.rec(I.TAG + t, await p.evaluate(() => document.querySelector('.chgwin .cw-body').innerText.split(/\s+/).join(' ').slice(0, 260))); await I.shot(w, 'v9-desk-store-name-' + t.replaceAll(' ', '-')) }
})
