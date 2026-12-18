import * as R from './alw-r4-lib.mjs'
const { L, A } = R
console.log('alw-r4-f9 v1')
L.SIZES.D.opts.deviceScaleFactor = 1
const { b, p } = await L.world('D')
await A.stage(p, 0)
const item = '#schedBoard .sb-arow.c6r:has([data-pcx="0.0"])'
const itemState = async tag => { const o = await p.evaluate(() => { const b = document.querySelector('#schedBoard [data-pcx="0.0"]'); const row = b.closest('.sb-arow'); return { cls: String(row.className), cxtag: !!row.querySelector('.cxtag'), t: (row.querySelector('textarea.ain') || {}).value } }); R.out(tag, o); return o }
await L.openBoard(p, 0); await L.wait(p, 500)
await itemState('item before')
const cancelNow = async () => { const b = p.locator('#schedBoard [data-pcx="0.0"]').first(); await b.scrollIntoViewIfNeeded(); await b.click(); await L.wait(p, 600); await p.keyboard.type('WRONG DAY'); await p.getByRole('button', { name: /^Cancel line$/ }).filter({ visible: true }).first().click(); await L.wait(p, 800) }
await cancelNow(); R.out('toast', await L.note(p)); const s1 = await itemState('after cancel 1')
R.out('pic', await R.zoom(p, 'f9-cancel1', item, 8))
await p.locator('#sbUndo').click(); await L.wait(p, 800)
const s2 = await itemState('after Undo'); R.out('Undo toast', await L.note(p)); R.out('pic', await R.zoom(p, 'f9-after-undo', item, 8))
await cancelNow(); const s3 = await itemState('after cancel 2'); R.out('pic', await R.zoom(p, 'f9-cancel2', item, 8))
R.out('cancel/undo/cancel', { cx1: /cx/.test(s1.cls), cx2: /cx/.test(s2.cls), cx3: /cx/.test(s3.cls) })
await L.closeBoard(p); await A.away(p)
R.out('AL1', await L.publishAL(p, 0)); await A.away(p)
R.out('ES word after AL1', await R.readDeco(p, R.DAY + '[data-txt="ap:0.0.prog"]'))
// the cancelled item's window: press its control on the board again
await L.openBoard(p, 0); await L.wait(p, 500)
const ctl = p.locator('#schedBoard [data-pcx="0.0"]').first()
R.out('control text / title', await ctl.evaluate(e => ({ t: e.textContent.trim(), title: e.title, cls: e.className })))
const winSel = async () => p.evaluate(() => [...document.querySelectorAll('[role=dialog], .modal, #cxPop, #cxSave')].filter(e => e.getBoundingClientRect().width > 0).map(e => ({ id: e.id, cls: String(e.className).slice(0, 30), t: e.textContent.trim().slice(0, 60) })).slice(0, 4))
for (const how of ['Escape', 'cancel button', 'X / outside']) {
  await ctl.scrollIntoViewIfNeeded(); await ctl.click(); await L.wait(p, 600)
  R.out('window opened', how, await winSel()); R.out('pic', await L.pic(p, `f9-cxwin-${how.replace(/\W/g, '_')}`))
  if (how === 'Escape') await p.keyboard.press('Escape')
  else if (how === 'cancel button') { const bt = p.getByRole('button', { name: /^(Cancel$|Close$|Keep|Back$)/ }).filter({ visible: true }).first(); R.out('button found', await bt.count() ? await bt.textContent() : 'none'); if (await bt.count()) await bt.click() }
  else { await p.mouse.click(5, 300) }
  await L.wait(p, 600)
  R.out('after close', how, { windows: await winSel(), boardUp: await L.boardUp(p), item: await itemState('item') })
  if (!(await L.boardUp(p))) await L.openBoard(p, 0)
}
await L.closeBoard(p); await A.away(p)
R.out('errors', p.errs)
await b.close()
