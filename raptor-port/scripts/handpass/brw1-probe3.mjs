/* W1 probe 3: the plans menu pencil's rename window */
const W = await import('./brw1-lib.mjs')
const { L, T, log } = W
console.log('brw1-probe3 v1')
const { b, p } = await W.world('D')
await L.signIn(p, 'ad', 'a')
const { plans } = await W.makePlans(p)
await T.planMenu(p, 6)
await p.locator('.wavemenu [data-planedit="dr1"]').filter({ visible: true }).first().click(); await L.wait(p, 600)
const dlg = await p.evaluate(() => { const els = [...document.querySelectorAll('[role=dialog], .modal, .wavemenu, dialog')].filter(e => e.getBoundingClientRect().width > 0); return els.map(e => e.outerHTML.slice(0, 2500)) })
log('dialog', dlg)
log('inputs', await p.evaluate(() => [...document.querySelectorAll('input,textarea')].filter(e => e.getBoundingClientRect().width > 0).map(e => e.outerHTML)))
await p.screenshot({ path: W.OUT + '/probe3-rename.png' })
await b.close()
