// c299-b-c23 v1 (Walker B) — C21 and C23 re-run with the set-ups corrected: Kestrel's own doors never ring him, so Saber gives Hunter
// Plan of 149 and Kestrel (149 only) reads; the bug report's bell looked at from Help and from another page.
import * as W from './c299-b-lib2.mjs'
const sizes = [['D', W.DESK], ['P', W.PHONE]]
const nums = b => b ? b.lines.map(l => ({ w: l.words.slice(0, 70), un: l.unread, num: l.num && [l.num.t, l.num.color], after: l.after && [l.after.t, l.after.color], dot: l.dot && l.dot.bg })) : null
const showOf = b => b ? b.show.map(x => [x.t, x.on, x.color, x.bg]) : null
for (const [tag, size] of sizes) {
  W.lot('c23-c21-' + tag, 'v1')
  {
    const { s } = await W.world(size, { sqn150: false })
    await W.signOut(s); await W.signIn(s, 'ad9')
    await W.bellOpen(s, `c21${tag}-kestrel-bell`)
    const b = await W.bellRead(s); await W.shot(s, `c21${tag}-kestrel-bell-list`, '[data-testid="bell-list"]')
    const hl = b && b.lines.find(l => /Hunter/.test(l.words))
    W.row(`C21-${tag}-one-squadron-bell`, 'RECORD', { lines: nums(b), show: showOf(b), numberColumn: b && b.lines.some(l => l.num), hunterLine: hl && { num: hl.num, after: hl.after }, expectedOnceD3326: 'a "Hunter 142" box after the name', todayHasAfterBox: !!(hl && hl.after) })
  }
  W.lot('c23-c23-' + tag, 'v1')
  {
    const p = await W.profile({ size }); const s = await W.win(p)
    await W.signIn(s, 'us9')
    await W.go(s, 'help'); await W.sleep(800)
    await W.typeIn(s, '#bugText', 'walkB: the picture will not load'); await W.press(s, '#bugSend', `c23${tag}-osprey-sent`, 900)
    await W.signOut(s); await W.signIn(s, 'ad')
    W.row(`C23-${tag}-saber-landing`, 'RECORD', { where: await W.where(s), note: await W.note(s), bellSel: await W.bellSel(s), lit: await W.bellLit(s) })
    await W.shot(s, `c23${tag}-saber-landing`)
    await W.sleep(4000)
    await W.display(s)
    await W.saveColour(s, 149, 120, null, `c23${tag}-saber-save149`)
    await W.sleep(3000)
    const sel = await W.bellSel(s)
    W.row(`C23-${tag}-bell-before-open`, 'RECORD', { sel, lit: await W.bellLit(s), where: await W.where(s), note: await W.note(s) })
    const opened = await W.bellOpen(s, `c23${tag}-saber-bell-149-off`)
    const b1 = await W.bellRead(s)
    await W.shot(s, `c23${tag}-saber-bell-149-off-list`)
    W.row(`C23-${tag}-report-rings-saber-149-off`, 'RECORD', { opened, lines: nums(b1), show: showOf(b1), empty: b1 && b1.empty })
    await W.bellClose(s)
  }
}
await W.finish()
