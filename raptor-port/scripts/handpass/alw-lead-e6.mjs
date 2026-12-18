/* [AL-LOOK] FULL walk — the lead looks for every route to a sim's typed outside-crew name (E6 / A31): the week and the
   board of each day, any box whose key ends ".who", and the text a sim row with no pucks shows. Then, if a route is
   found, changes it on a published day and reads its mark.  ALW_URL ALW_OUT ALW_TAG=Y node scripts/handpass/alw-lead-e6.mjs */
import * as L from './alw-lib.mjs'
L.log('alw-lead-e6 v1')
const { b, p } = await L.world('D')
await L.signIn(p)
const find = root => p.evaluate(root => [...document.querySelectorAll(root + ' [data-txt*=".who"], ' + root + ' [data-bfld*=".who"], ' + root + ' [data-txt^="sr:"], ' + root + ' [data-bfld^="sr:"]')].filter(e => /who/.test(e.getAttribute('data-txt') || e.getAttribute('data-bfld') || '')).map(e => (e.getAttribute('data-txt') || e.getAttribute('data-bfld')) + '=' + ((e.value != null ? e.value : e.textContent) || '').trim() + (e.getBoundingClientRect().width > 0 ? '' : ' (hidden)')), root)
const simText = root => p.evaluate(root => [...document.querySelectorAll(root + ' *')].filter(e => e.children.length === 0 && /EXT/.test(e.textContent || '') && e.getBoundingClientRect().width > 0).map(e => e.tagName + '.' + e.className + ' "' + e.textContent.trim().slice(0, 30) + '" ' + (e.closest('[data-txt],[data-bfld]') ? (e.closest('[data-txt],[data-bfld]').getAttribute('data-txt') || e.closest('[data-txt],[data-bfld]').getAttribute('data-bfld')) : '')).slice(0, 8), root)
L.log('week who-boxes:', JSON.stringify(await find('#eWeek')))
L.log('week EXT texts:', JSON.stringify(await simText('#eWeek')))
let route = null
for (const di of [0, 1, 2, 3, 4]) {
  await L.openBoard(p, di)
  const f = await find('#schedBoard'), t = await simText('#schedBoard')
  L.log('board day', di, 'who-boxes:', JSON.stringify(f), 'EXT texts:', JSON.stringify(t))
  if (!route) { const v = f.find(x => !/hidden/.test(x)); if (v) route = [di, v.split('=')[0]] }
  await L.closeBoard(p)
}
L.log('route:', route)
if (route) {
  const [di, key] = route
  L.log('publish', di, await L.publishDay(p, di))
  await L.openBoard(p, di)
  const el = p.locator(`#schedBoard [data-bfld="${key}"]`).filter({ visible: true }).first()
  await el.scrollIntoViewIfNeeded(); await el.click(); await el.fill('EXT SQN 145'); await el.evaluate(e => e.blur()); await L.wait(p, 600)
  const m = await L.marks(p, '#schedBoard')
  L.check('E6', m.some(x => x.key === key && /wait1/.test(x.st)), 'the typed crew name changed on the board wears the waiting mark', m.filter(x => x.key === key))
  await L.pic(p, 'E6-D-board-crew', `#schedBoard [data-bfld="${key}"]`, 60)
  await L.closeBoard(p)
  const w = await L.marks(p, L.daySel(di))
  L.log('week marks after (the crew name):', JSON.stringify(w.filter(x => /EXT|145/.test(x.text) || x.kind === 'key')))
  await L.pic(p, 'E6-D-week-crew', `${L.daySel(di)} .alkey`, 300)
}
L.log('errors', p.errs)
await b.close()
