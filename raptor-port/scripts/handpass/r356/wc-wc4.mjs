// wc-wc4 v1 (walker C, chat 357, 11 Dec 26) — WC4: a sign-out that cannot reload (Q5): ?savefail, Saber on Balances "Reaper", a figure waiting unsaved, Logout, Ranger in the same tab
//   node scripts/handpass/r356/wc-wc4.mjs --dist D:/raptor-work/357/dist-2bb2ac5 --out D:/raptor-work/357/walk/c/wc4
import * as L from './rc-lib.mjs'
const { A, TT, sleep, say, press, shot, shown, row } = L
console.log('wc-wc4 v1')
const url = s => s.page.url()
const lw = async s => ({ ...(await L.snap(s)), url: url(s), band: await A.band(s), sq: await s.page.evaluate(() => (document.getElementById('sqnMenuBtn')?.textContent || '').trim().slice(0, 20)), luser: await shown(s, '#luser'), toast: await A.note(s), notes: await A.notesSince(s, 0) })
for (const size of [{ ...A.DESK }, A.PHONE]) {
  const d = size.touch ? 'p' : 'd'
  A.lot(`wc4-${d}`, 'wc-wc4 v1')
  const p = await A.profile({ size, dz: size.touch ? null : 1.25 }); const s = await A.win(p, '?savefail')
  say('  opened at', url(s))
  await A.signIn(s, 'ad'); say('  after sign-in url', url(s))
  await L.toBal(s, null); await L.searchOpen(s); await A.typeIn(s, TT('bal-search'), 'Reaper'); await sleep(500)
  const pid = await L.pidOf(s, 'Reaper'); const box = TT(`bal-LVE-${pid}`)
  const a0 = await lw(s); await shot(s, `${d}-wc4-01-bal-typed`)
  // make one change so a save is waiting
  const b = await A.boxOf(s, box); say('  LVE box drawn', !!b)
  await press(s, box, null, 400); await s.page.keyboard.press('Control+A'); await s.page.keyboard.type('12'); await s.page.keyboard.press('Enter'); await sleep(1500)
  const a1 = await lw(s); await shot(s, `${d}-wc4-02-change-made`)
  L.check(`${d}-WC4 set-up: the "Not saved" band shows after the figure`, !!a1.band, { a0, a1 })
  // Logout
  const out = (await A.shown(s, '#logout')) ? '#logout' : null
  if (s.phone) { await press(s, '#burger', null, 600); await shot(s, `${d}-wc4-03-drawer`); await press(s, '#drawerLogout', `${d}-wc4-04-logout`, 1500) } else await press(s, '#logout', `${d}-wc4-04-logout`, 1500)
  const o1 = await lw(s); say('  after Logout:', JSON.stringify({ luser: o1.luser, url: o1.url, band: o1.band, page: o1.page, notes: o1.notes }))
  await shot(s, `${d}-wc4-05-after-logout`)
  row(`${d}-WC4 RECORD what Logout says and does with the save waiting`, 'RECORD', { afterLogout: o1, dialogsSeenInLog: 'see the lot log lines DIALOG' }, [`${d}-wc4-04-logout`, `${d}-wc4-05-after-logout`])
  if (!o1.luser) { await sleep(2500); const o2 = await lw(s); await shot(s, `${d}-wc4-05b-later`); say('  later', JSON.stringify({ luser: o2.luser, page: o2.page, band: o2.band })); row(`${d}-WC4 still not at the sign-in card after 2.5 s`, 'RECORD', o2) }
  if (await shown(s, '#luser')) {
    await A.signIn(s, 'us')
    await sleep(500); say('  signed in us, url', url(s))
    await L.goTo(s, 'leavewar'); await sleep(1500)
    const r0 = await lw(s); await shot(s, `${d}-wc4-06-ranger-leavewar`)
    L.check(`${d}-WC4 Ranger opens the Leave War on the Grid, no "Reaper" words`, r0.page === 'leavewar' && r0.tab === 'lw-tab-grid' && r0.gridShown === true && !r0.box, r0)
    await press(s, TT('lw-tab-balances'), `${d}-wc4-07-ranger-balances`, 1000)
    const r1 = await lw(s); const bal = await L.bal(s)
    L.check(`${d}-WC4 Ranger's Balances fresh: box empty, many rows, view Balances`, r1.tab === 'lw-tab-balances' && !bal.box && bal.people > 1 && bal.viewBal === 'true', { r1, bal })
  } else row(`${d}-WC4 sign-in as Ranger`, 'NOT WALKED', { reason: 'no sign-in card after Logout' })
}
await A.finish()
