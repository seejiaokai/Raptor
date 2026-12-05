// c299-b-c23b v1 (Walker B) — C23 again: Saber signs in, the app takes him to Help by itself (a new bug report); wait, then the bell from Help,
// 149 off under Show (his fresh state), a new 149 colour saved first; then 149 on.
import * as W from './c299-b-lib2.mjs'
const sizes = [['D', W.DESK], ['P', W.PHONE]]
const nums = b => b ? b.lines.map(l => ({ w: l.words.slice(0, 70), un: l.unread, num: l.num && [l.num.t, l.num.color], after: l.after && [l.after.t, l.after.color], dot: l.dot && l.dot.bg })) : null
const showOf = b => b ? b.show.map(x => [x.t, x.on, x.color, x.bg]) : null
for (const [tag, size] of sizes) {
  W.lot('c23b-' + tag, 'v1')
  const p = await W.profile({ size }); const s = await W.win(p)
  await W.signIn(s, 'us9')
  await W.go(s, 'help'); await W.sleep(800)
  await W.typeIn(s, '#bugText', 'walkB: the picture will not load'); await W.press(s, '#bugSend', `c23${tag}-osprey-sent`, 900)
  await W.signOut(s); await W.signIn(s, 'ad')
  await W.sleep(6000)
  W.row(`C23-${tag}-saber-lands`, 'RECORD', { where: await W.where(s), note: await W.note(s), lit: await W.bellLit(s) })
  await W.shot(s, `c23${tag}-saber-lands`)
  await W.display(s); await W.sleep(1500)
  const w1 = await W.where(s)
  await W.saveColour(s, 149, 120, null, `c23${tag}-saber-save149`)
  await W.sleep(1500)
  W.row(`C23-${tag}-after-save-where`, 'RECORD', { w1, w2: await W.where(s) })
  const first = await W.bellOpen(s, `c23${tag}-bell-press-1`)
  W.row(`C23-${tag}-first-bell-press`, 'RECORD', { listOpened: first, where: await W.where(s), note: await W.note(s) })
  await W.sleep(1500)
  const opened = await W.bellOpen(s, `c23${tag}-bell-149-off`)
  const b1 = await W.bellRead(s)
  await W.shot(s, `c23${tag}-bell-149-off-list`)
  W.row(`C23-${tag}-report-rings-saber-149-off`, 'RECORD', { opened, where: await W.where(s), lines: nums(b1), show: showOf(b1) })
  if (opened) {
    await W.showSet(s, { '149': true }); await W.sleep(500)
    const b2 = await W.bellRead(s); await W.shot(s, `c23${tag}-bell-149-on-list`)
    W.row(`C23-${tag}-with-149-on`, 'RECORD', { lines: nums(b2), show: showOf(b2) })
    await W.bellClose(s)
  }
}
await W.finish()
