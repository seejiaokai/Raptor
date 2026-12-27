// rr-a-w1 v2 (walker A) — W1: Undo from Inputs, the last man; Redo; the desktop keys (RECORD); once more at 2560 wide
import * as L from './rr-a-lib.mjs'
const { sleep, say, shot, check, row, G, brief, setView, keyPress } = L
console.log('rr-a-w1 v2')
const DAY = '2026-02-09'
async function one(size, tag, withKeys, raw) {
  let s, ids
  if (raw) {
    L.lot(tag, 'rr-a ' + tag)
    s = await L.win(await L.profile({ size, dz: null }))
    await L.signIn(s, 'ad'); await L.goTo(s, 'leavewar'); await sleep(1800); ids = await L.rowIds(s)
  } else ({ s, ids } = await L.world(size, tag))
  const pid = ids[ids.length - 1]
  say('  rows', ids.length, 'last', pid, 'inner', await s.page.evaluate(() => [innerWidth, innerHeight]))
  await L.placeLL(s, pid, DAY, `${tag}-01`)
  say('  cell after place:', await L.cellText(s, pid, DAY))
  await setView(s, { y: 0 })
  const b0 = await G(s, pid, DAY)
  row(`W1 ${tag} before: row out of view at the page's top`, b0.inView ? 'FAIL' : 'PASS', brief(b0))
  await shot(s, `${tag}-02-before`)
  await L.goTo(s, 'inputs'); await sleep(800)
  await L.undo(s, `${tag}-03-undo`, 1800)
  const a1 = await G(s, pid, DAY)
  check(`W1 ${tag} Undo on Inputs: war forward, row in view, day in view, LL gone`, a1.page === 'leavewar' && a1.inView && a1.col && a1.col.inView && !/LL/.test(a1.col.text), brief(a1))
  row(`W1 ${tag} passing note against his row (RECORD)`, a1.rowOverToast ? 'RECORD' : 'RECORD', { toast: a1.toast, row: [a1.rowTop, a1.rowBottom], dayCell: a1.col && [a1.col.left, a1.col.right], overlapsRow: a1.rowOverToast })
  await sleep(500)
  await L.redo(s, `${tag}-04-redo`, 1500)
  const a2 = await G(s, pid, DAY)
  check(`W1 ${tag} Redo with row in view: nothing moves, LL back`, Math.abs(a2.y - a1.y) < 2 && Math.abs(a2.x - a1.x) < 2 && /LL/.test(a2.col?.text || ''), { before: [a1.y, a1.x], after: [a2.y, a2.x], day: a2.col?.text })
  if (withKeys) {
    const probe = async (k, where, name) => {
      const before = await G(s, pid, DAY)
      await keyPress(s, k, name, 1500)
      const after = await G(s, pid, DAY)
      row(`W1 ${tag} ${k} ${where} (RECORD: does the key do anything?)`, 'RECORD', { before: { page: before.page, y: before.y, day: before.col?.text }, after: { page: after.page, y: after.y, rowIn: after.inView, day: after.col?.text }, changed: before.col?.text !== after.col?.text || before.page !== after.page })
    }
    await setView(s, { y: 0 })
    await L.goTo(s, 'inputs'); await sleep(800)
    await probe('Control+z', 'from Inputs', `${tag}-05-ctrlz-inputs`)
    await L.goTo(s, 'leavewar'); await sleep(900); await setView(s, { y: 0 })
    await probe('Control+z', 'on the war, row out of view', `${tag}-06-ctrlz-war`)
    await probe('Control+Shift+Z', 'on the war', `${tag}-07-ctrlshiftz-war`)
    await probe('Control+y', 'on the war', `${tag}-08-ctrly-war`)
  }
  return s
}
await one(L.DESK, 'dk', true, false)
await one({ eng: 'chromium', w: 2560, h: 1440, scale: 1, touch: false }, 'wide', false, true)
await L.finish()
