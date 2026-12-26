// rc-wb10 v1 — WB10: changed while Balances is hidden: (a) an approved leave filed on Inputs, (b) an archive on Admin -> Users
import * as L from './rc-lib.mjs'
const { A, TT, sleep, say, press, shot, shown, row } = L
console.log('rc-wb10 v1')
const rowTxt = s => s.page.evaluate(() => { const r = [...document.querySelectorAll('[data-testid^="bal-row-"]')].find(e => e.getBoundingClientRect().width > 1); return r ? r.textContent.replace(/\s+/g, ' ').trim().slice(0, 160) : null })
const full = async s => ({ ...(await L.snap(s)), row: await rowTxt(s), head: await s.page.evaluate(() => { const m = document.body.innerText.match(/DAYS TAKEN IN [A-Z0-9 -]+/i); return m ? m[0] : null }), empty: await s.page.evaluate(() => (document.body.innerText.match(/No one by that name[^\n]*/) || [null])[0]) })
for (const size of [{ ...A.DESK }, A.PHONE]) {
  const d = size.touch ? 'p' : 'd'
  A.lot(`wb10-${d}`, 'rc-wb10 v1')
  for (const what of ['leave', 'archive']) {
    const s = await L.newRun(size); await A.signIn(s, 'ad')
    await L.toBal(s, null); await press(s, TT('bal-view-taken'), null, 600); await L.searchOpen(s); await A.typeIn(s, TT('bal-search'), 'Ranger'); await sleep(500)
    const pid = await L.pidOf(s, 'Ranger'); const b0 = await full(s); await shot(s, `${d}-wb10-${what}-00-before`)
    await L.goTo(s, 'inputs'); await sleep(900)
    let did = null
    if (what === 'leave') {
      for (const ty of ['LL', 'Leave', 'Local leave']) { did = await A.fileInput(s, '2026-12-14', pid, ty, `${d}-wb10-leave-01-filed-${ty}`); if (did) break }
    } else {
      await A.users(s); const sel = await A.openRow(s, 'Ranger'); await shot(s, `${d}-wb10-archive-01-row`)
      if (sel && await shown(s, '#accEdArchive')) { await press(s, '#accEdArchive', `${d}-wb10-archive-02-archive`, 900); const conf = await s.page.evaluate(() => [...document.querySelectorAll('button')].filter(b => b.getBoundingClientRect().width > 1 && /archive|confirm|yes|sure/i.test(b.textContent)).map(b => (b.id || b.dataset.testid || '') + '|' + b.textContent.trim().slice(0, 20)).slice(0, 8)); did = { sel, conf } }
    }
    say('  did', what, JSON.stringify(did))
    await L.goTo(s, 'leavewar'); await sleep(1600); await shot(s, `${d}-wb10-${what}-03-back`)
    const b1 = await full(s)
    row(`${d}-WB10 ${what}`, did ? 'RECORD' : 'NOT WALKED', { did, before: b0, afterReturn: b1, expect: 'words kept; rows true to now; honest empty where no longer matching' })
  }
}
await A.finish()
