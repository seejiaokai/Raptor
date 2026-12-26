// [MSQ-S2-U6-CARDS] the walk of his D3305 (chat 253, 5 Dec 26), on the frozen build 67db5e7e4. Desktop only: the four jumps
// under "Users" stand in Admin's left column at a desktop's width; a phone has its row of jumps on Users itself, where a
// press never touches the ticks.
//   cd raptor-port && F_DIST=D:/wt/u6d-dist-67db5e7e4 F_BUNDLE=index-7vlprpfu.js F_OUT=docs/img/handpass/2026-12-05-msq-s2-u6d/jumps F_LOG=w253-jumps.txt node scripts/handpass/n253/jumps-walk.mjs
// The world `cards` (chat 244's), Hunter on 142. For each single Filter tick (Seat: Pilots, WSOs, Personnel; Role: member,
// admin, Plans 142) and each of the four jumps: the tick set on Users by presses, what each group shows read off the screen
// (a group whose heading has "Nobody matches." under it is one the tick hides whole), Squadrons opened, the jump pressed
// there. EXPECTED (his D3305, the agent's reading R2): the tick gone exactly where the pressed group read "Nobody matches.",
// kept everywhere else; Users open, the search empty, the pressed jump lit. Then the twins: a search typed with the tick;
// on Users itself a jump never touches the ticks. Assertions of the RIGHT behaviour — re-running it is the re-walk.
import * as L from '../n244/f/f-lib.mjs'
const { say, J, sleep } = L
say('w253 jumps-walk v1', L.DIST, L.BUNDLE)
const KS = ['people', 'outgoing', 'incoming', 'others']
const TICKS = ['seat:Pilots', 'seat:WSOs', 'seat:Personnel', 'role:member', 'role:admin', 'role:plans']
const filterOn = s => s.page.evaluate(() => !!document.querySelector('#accFilter.on'))
const findVal = s => s.page.evaluate(() => document.getElementById('accFind')?.value ?? null)
/* each group's "Nobody matches." on Users, read off the screen: People's own line, or the line under a group's heading */
const emptied = s => s.page.evaluate(() => ({
  people: !!document.querySelector('#accNoMatch') && !!document.querySelector('#accList #accNoMatch'),
  outgoing: !!document.querySelector('#accOutgoing .od-gnomatch'),
  incoming: !!document.querySelector('#accIncoming .od-gnomatch'),
  others: !!document.querySelector('#accOthers .od-gnomatch'),
}))
async function setTick(s, t) {
  if (await filterOn(s)) { await L.pressAt(s, '#accFilter', 300); if (await L.boxOf(s, '#accFilterClear')) await L.pressAt(s, '#accFilterClear', 300); await L.pressAt(s, '#accFilter', 300) }
  await L.pressAt(s, '#accFilter', 300)
  const at = await L.pressAt(s, `[data-ftick="${t}"]`, 300)
  await L.pressAt(s, '#accFilter', 400)
  return !!at
}
const jump = (s, k) => L.pressAt(s, `#page-admin .adm-jumps button.adm-jump[data-jump="${k}"]`, 0)

const s = await L.open('cards')
try {
  await L.signIn(s, 'ad2'); await L.users(s); await L.assertWhole(s)
  for (const t of TICKS) {
    for (const k of KS) {
      await L.users(s)
      if (!(await setTick(s, t))) { L.row(`J ${t} ${k}`, 'NOT WALKED', { why: 'no such tick on this page' }); break }
      await L.toTop(s)
      const em = await emptied(s)
      const shown = (await L.jumps(s)).find(j => j.k === k)
      await L.adminCat(s, 'Squadrons')
      const onCol = (await L.jumps(s)).find(j => j.k === k)
      if (!onCol || onCol.dis) { L.row(`J ${t} ${k}`, 'NOT WALKED', { why: 'no live jump for the group on Squadrons', onCol }); continue }
      await jump(s, k); await L.settle(s); await sleep(500)
      const pic = `J-${t.replace(':', '-')}-${k}`
      await L.shot(s, pic)
      const after = { cur: await L.curPage(s), filterLit: await filterOn(s), find: await findVal(s), lit: await L.lit(s), emptiedAfter: await emptied(s) }
      const want = !em[k]
      const ok = after.cur === 'admin' && after.filterLit === want && after.find === '' && J(after.lit) === J([k])
      L.row(`J ${t} → ${k}`, ok ? 'PASS' : 'FAIL', { hidWholeGroup: em[k], tickKept: after.filterLit, expectedKept: want, after, jumpOnUsers: shown }, [pic + '.png'])
    }
  }
  /* twin: a search typed with a tick that hides all of Outgoing — both let go by the one press */
  {
    await L.users(s)
    let hide = null
    for (const t of TICKS) { await setTick(s, t); await L.toTop(s); if ((await emptied(s)).outgoing) { hide = t; break } }
    if (!hide) L.row('J search+tick → outgoing', 'NOT WALKED', { why: 'no single tick hides all of Outgoing in this world' })
    else {
      await L.typeFind(s, 'a')
      await L.adminCat(s, 'Squadrons'); await jump(s, 'outgoing'); await L.settle(s); await sleep(500)
      await L.shot(s, 'J-search-and-tick-outgoing')
      const after = { filterLit: await filterOn(s), find: await findVal(s), lit: await L.lit(s), emptied: await emptied(s) }
      L.row(`J search "a" + ${hide} → outgoing`, after.filterLit === false && after.find === '' && !after.emptied.outgoing ? 'PASS' : 'FAIL', after, ['J-search-and-tick-outgoing.png'])
      /* twin: on Users itself the jump never touches the ticks */
      await setTick(s, hide); await L.toTop(s)
      await jump(s, 'outgoing'); await L.settle(s); await sleep(500)
      await L.shot(s, 'J-on-users-outgoing')
      const on = { filterLit: await filterOn(s), emptied: await emptied(s) }
      L.row(`J on Users itself, ${hide} → outgoing`, on.filterLit === true && on.emptied.outgoing ? 'PASS' : 'FAIL', on, ['J-on-users-outgoing.png'])
    }
  }
} finally { await L.done(s); await L.closeAll(); L.dump('w253-jumps-results.json') }
const pass = L.results.filter(r => r.verdict === 'PASS').length, fail = L.results.filter(r => r.verdict === 'FAIL').length
say(`\n${pass} PASS · ${fail} FAIL · ${L.results.length - pass - fail} NOT WALKED`)
