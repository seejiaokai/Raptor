// wd-wd5 v1 — WD5: the plain-user round on this build (D1557): Saber then Ranger, phone and desktop
import * as L from './rc-lib.mjs'
const { A, TT, sleep, say, press, shot, shown, row, check } = L
console.log('wd-wd5 v1')
const closeBtn = s => s.page.evaluate(() => { const b = [...document.querySelectorAll('[aria-label="Close"], .win-x')].filter(e => e.getBoundingClientRect().width > 1 && e.getBoundingClientRect().height > 1).pop(); document.querySelectorAll('[data-wd5x]').forEach(e => e.removeAttribute('data-wd5x')); if (!b) return null; b.setAttribute('data-wd5x', '1'); return b.getAttribute('aria-label') || b.className })
const wins = s => s.page.evaluate(() => [...document.querySelectorAll('[data-testid$="-sheet"],[data-testid="person-window"],[data-testid="oil-tracker-panel"],.floatwin,[role=dialog]')].filter(e => e.getBoundingClientRect().width > 1 && e.getBoundingClientRect().height > 1).map(e => (e.dataset.testid || e.className).toString().slice(0, 30)))
const st = async s => ({ ...(await L.snap(s)), wins: await wins(s) })
for (const [d, size] of [['d', { ...A.DESK }], ['p', A.PHONE]]) {
  for (const who of ['ad', 'us']) {
    const tag = `${d}-${who}`
    A.lot(`wd5-${tag}`, 'wd-wd5 v1'); const s = await L.newRun(size); await A.signIn(s, who)
    await L.goTo(s, 'leavewar'); await sleep(1500); await shot(s, `${tag}-01-leavewar-first`)
    await press(s, TT('lw-tab-balances'), `${tag}-02-balances`, 900)
    await L.searchOpen(s); await A.typeIn(s, TT('bal-search'), 'Reaper'); await sleep(500); await shot(s, `${tag}-03-typed`)
    await L.goTo(s, 'help'); await sleep(600); await shot(s, `${tag}-04-help`)
    await L.goTo(s, 'leavewar'); await sleep(1300); await shot(s, `${tag}-05-back`)
    const a = await L.snap(s); check(`${tag}-WD5 back from Help: Balances, "Reaper" kept`, a.tab === 'lw-tab-balances' && a.box === 'Reaper' && a.people === 1, a)
    await press(s, TT('bal-view-taken'), `${tag}-06-days-taken`, 700)
    await press(s, TT('lw-tab-grid'), `${tag}-07-grid`, 1000)
    const g = await L.snap(s); check(`${tag}-WD5 Grid tab shows the Grid`, g.tab === 'lw-tab-grid' && g.gridShown === true, g)
    if (who === 'ad') { await press(s, TT('lw-tab-approvals'), `${tag}-08-approvals`, 1000) }
    await press(s, TT('lw-tab-balances'), `${tag}-09-balances`, 900)
    const b = await L.snap(s); row(`${tag}-WD5 Balances again after Grid${who === 'ad' ? ' and Approvals' : ''}`, 'RECORD', b)
    // windows opened from Balances: the person window (a name), OIL ›, Grades (admin), the gear (admin)
    const pidR = await L.pidOf(s, 'Reaper') || await L.pidOf(s, 'Ranger')
    const opens = [['person', () => press(s, TT(`bal-name-${pidR}`), null, 800)]]
    opens.push(['oil', async () => { const id = await s.page.evaluate(() => document.querySelector('[data-testid^="bal-oil-"]')?.dataset.testid); return id ? press(s, TT(id), null, 900) : null }])
    if (who === 'ad') { opens.push(['grades', () => press(s, TT('bal-grades'), null, 800)]); opens.push(['gear', () => press(s, TT('settings-open'), null, 800)]) }
    for (const [name, open] of opens) {
      for (const how of ['x', 'outside']) {
        if (!(await shown(s, TT('lw-tab-balances'))) || (await L.tabSel(s)) !== 'lw-tab-balances') { await press(s, TT('lw-tab-balances'), null, 800) }
        await open(); const w0 = await st(s); await shot(s, `${tag}-10-${name}-${how}-open`)
        if (how === 'x') { const c = await closeBtn(s); if (c !== null) await press(s, '[data-wd5x="1"]', `${tag}-10-${name}-x-pressed`, 700); else say('  no close control for', name) }
        else { const vp = await s.page.evaluate(() => [innerWidth, innerHeight]); const pt = { x: 6, y: vp[1] - 6, w: 2, h: 2 }; await press(s, pt, `${tag}-10-${name}-outside-pressed`, 700) }
        const w1 = await st(s)
        row(`${tag}-WD5 ${name} opened from Balances, closed by ${how === 'x' ? '✕' : 'a tap outside'}`, w0.wins.length > 0 && w1.wins.length === 0 && w1.tab === 'lw-tab-balances' ? 'PASS' : 'RECORD', { opened: w0.wins, shutAfter: w1.wins, tabAfter: w1.tab, boxAfter: w1.box })
        if (w1.wins.length) { const c = await closeBtn(s); if (c !== null) await press(s, '[data-wd5x="1"]', null, 600); await s.page.keyboard.press('Escape'); await sleep(400) }
        if (name === 'oil' && (await L.tabSel(s)) !== 'lw-tab-balances') { say('  oil closed away from Balances:', JSON.stringify(await st(s))) }
      }
    }
  }
}
await A.finish()
