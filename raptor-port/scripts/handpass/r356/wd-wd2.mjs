// wd-wd2 v1 — WD2: changed while Balances is hidden: an approved LL for Ranger (Inputs), a rename (Quals), an archive (Admin -> Users).
// flags: --phone  --idle (five minutes on the other page before returning, leave case only)  --only leave,rename,archive
import * as L from './rc-lib.mjs'
const { A, TT, sleep, say, press, shot, shown, row } = L
const flag = f => process.argv.includes(f)
const oi = process.argv.indexOf('--only')
const only = (oi >= 0 ? process.argv[oi + 1] : 'leave,rename,archive').split(',')
console.log('wd-wd2 v1')
const rowTxt = s => s.page.evaluate(() => { const r = [...document.querySelectorAll('[data-testid^="bal-row-"]')].find(e => e.getBoundingClientRect().width > 1); return r ? r.textContent.replace(/\s+/g, ' ').trim().slice(0, 200) : null })
const full = async s => ({ ...(await L.snap(s)), row: await rowTxt(s), head: await s.page.evaluate(() => { const m = document.body.innerText.match(/DAYS TAKEN IN [A-Z0-9 -]+/i); return m ? m[0] : null }), empty: await s.page.evaluate(() => (document.body.innerText.match(/No one by that name[^\n]*/) || [null])[0]) })
const size = flag('--phone') ? A.PHONE : { ...A.DESK }
const d = size.touch ? 'p' : 'd'
const idle = flag('--idle')
const di = process.argv.indexOf('--date')
const DATE = di >= 0 ? process.argv[di + 1] : '2026-12-14'
for (const what of only) {
  A.lot(`wd2-${d}${idle ? 'idle' : ''}-${what}`, 'wd-wd2 v1')
  const s = await L.newRun(size); await A.signIn(s, 'ad')
  await L.toBal(s, null); await press(s, TT('bal-view-taken'), null, 600); await L.searchOpen(s); await A.typeIn(s, TT('bal-search'), 'Ranger'); await sleep(500)
  const pid = await L.pidOf(s, 'Ranger'); const b0 = await full(s); await shot(s, `${d}-wd2-${what}-00-before`)
  let did = null
  if (what === 'leave') {
    await L.goTo(s, 'inputs'); await sleep(900)
    const ok = await shown(s, `[data-icday="${DATE}"]`)
    if (ok) {
      await press(s, `[data-icday="${DATE}"]`, null, 600); await press(s, '#icPopAdd', null, 700)
      await A.selectIn(s, '#inpEditPerson', pid); await A.selectIn(s, '#inpEditType', 'LL'); await sleep(300)
      await press(s, '#inpEditSave', `${d}-wd2-leave-01-add`, 900)
      const nodoc = await s.page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(e => e.textContent.trim() === 'No document' && e.getBoundingClientRect().width > 1); if (b) { b.setAttribute('data-wdnd', '1'); return true } return false })
      if (nodoc) await press(s, '[data-wdnd="1"]', `${d}-wd2-leave-02-nodoc`, 1000)
      if (await shown(s, '.floatwin.inpedwin .win-x')) await press(s, '.floatwin.inpedwin .win-x', null, 500)
      did = { nodoc, windows: await s.page.evaluate(() => [...document.querySelectorAll('.floatwin')].filter(w => w.getBoundingClientRect().width > 1).map(w => w.textContent.replace(/\s+/g, ' ').slice(0, 60))) }
      await shot(s, `${d}-wd2-leave-03-filed`)
    } else did = { err: 'day not on screen' }
  } else if (what === 'rename') {
    await L.goTo(s, 'quals'); await sleep(900); await press(s, '#qEdit', null, 700)
    const has = await s.page.evaluate(id => !!document.querySelector(`input.qcs[data-cs="${id}"]`), pid)
    if (has) {
      const sel = `input.qcs[data-cs="${pid}"]`
      await s.page.locator(sel).scrollIntoViewIfNeeded(); await s.page.locator(sel).fill("Wombat"); await s.page.locator(sel).press('Tab'); await sleep(700)
      await shot(s, `${d}-wd2-rename-01-renamed`)
      did = { renamed: await s.page.evaluate(id => document.querySelector(`input.qcs[data-cs="${id}"]`)?.value, pid), note: await A.note(s) }
      if (await shown(s, '#qEdit')) await press(s, '#qEdit', null, 500)
    } else did = { err: 'no callsign box' }
  } else {
    await A.users(s); const sel = await A.openRow(s, 'Ranger')
    if (sel && await shown(s, '#accEdArchive')) { await press(s, '#accEdArchive', `${d}-wd2-archive-01`, 900); did = { sel } } else did = { err: 'no archive button', sel }
  }
  say('  did', what, JSON.stringify(did))
  if (idle) { say('  idle 300s on the other page'); await sleep(300000) }
  for (let i = 0; i < 4 && await shown(s, '.floatwin .win-x'); i++) await press(s, '.floatwin .win-x', null, 500)
  const pageBefore = await s.page.evaluate(() => window.CURPAGE)
  await L.goTo(s, 'leavewar'); await sleep(1600); await shot(s, `${d}-wd2-${what}-04-back`)
  say('  on the other page:', pageBefore, '; back on:', await s.page.evaluate(() => window.CURPAGE))
  const b1 = await full(s)
  // and a fresh read, no trip: press Grid then Balances
  await press(s, TT('lw-tab-grid'), null, 700); await press(s, TT('lw-tab-balances'), `${d}-wd2-${what}-05-balances-pressed`, 900)
  const b2 = await full(s)
  // a fresh read of the same man on a freshly opened Days taken (what a first visit shows now)
  await press(s, TT('bal-view-taken'), null, 600); await L.searchOpen(s); await A.typeIn(s, TT('bal-search'), what === 'rename' ? 'Wombat' : 'Ranger'); await sleep(500)
  const b3 = await full(s); await shot(s, `${d}-wd2-${what}-06-fresh`)
  row(`${d}-WD2 ${what}${idle ? ' (5 min idle)' : ''} ${DATE}`, did && !did.err ? 'RECORD' : 'NOT WALKED', { did, before: b0, afterReturn: b1, afterGridThenBalances: b2, freshRead: b3 })
}
await A.finish()
