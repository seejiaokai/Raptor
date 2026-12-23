import * as I from './lib.mjs'
await I.run('x9', ['desk', 'cr'], async (w, k) => {
  const seen = async (n, sel) => { I.rec(k + ' ' + n, await w.page.evaluate(sel => [...document.querySelectorAll(sel)].filter(e => e.getClientRects().length).map(e => e.outerHTML.replace(/<svg.*?<\/svg>/g, '').slice(0, 1500)).slice(0, 2), sel)); await I.shot(w, `x9-${k}-${n}`) }
  await I.show(w, 'board', 0)
  await I.press(w, '#schedBoard [data-wvadd="0"]'); await seen('wave-menu', '.wavemenu'); await I.key(w, 'Escape'); await I.sleep(300)
  if (!(await w.page.locator('#schedBoard').count())) { I.rec(k, 'Escape shut the board'); await I.show(w, 'board', 0) }
  await I.press(w, '#schedBoard [data-lcx="0.0.0.0"]'); await I.sleep(300)
  I.rec(k + ' cancel box', await w.page.evaluate(() => [...document.querySelectorAll('[role=dialog],[role=alertdialog],dialog,.modal,.sb-cx,.mbox')].filter(e => e.getClientRects().length).map(e => e.outerHTML.slice(0, 1600)))); await I.shot(w, `x9-${k}-cancel`)
  await I.key(w, 'Escape'); await I.sleep(300)
  I.rec(k + ' wave select', await w.page.evaluate(() => [...document.querySelectorAll('#schedBoard select')].filter(e => !e.closest('.signoff')).slice(0, 1).map(e => JSON.stringify(e.dataset) + [...e.options].map(o => o.value + '=' + o.text).join('|'))))
  await I.press(w, '#schedBoard [data-stcfg="0.0.0.0"]'); await I.press(w, '.stmenu .st-pen', { noscroll: true }); await seen('stores-pen', '.stmenu'); await I.pressAt(w, 5, 300); await I.sleep(300)
  await I.press(w, '#schedBoard [data-dayinfo="0"]'); await I.sleep(400); await I.shot(w, `x9-${k}-details`); await I.key(w, 'Escape'); await I.sleep(300)
})
