// wd-wd4 v1 — WD4: a departure stopped: Help's bug report half filled, then the Leave War link (Balances searched, Days taken, left behind)
import * as L from './ra-lib.mjs'
const { sleep, say, shot, press, tabs, goTo, row, check } = L
const TT = id => `[data-testid="${id}"]`
console.log('wd-wd4 v1')
const card = s => s.page.evaluate(() => { const t = document.body.innerText; const m = t.match(/Discard what you typed\?[^\n]*/); const bs = [...document.querySelectorAll('button')].filter(b => b.getBoundingClientRect().width > 1 && /^(Keep editing|Discard)/.test(b.textContent.trim())); bs.forEach(b => b.setAttribute('data-wd4', b.textContent.trim().split(' ')[0])); return { asks: !!m, line: m ? m[0] : null, btns: bs.map(b => b.textContent.trim()), page: window.CURPAGE } })
async function linkLW(s, tag) {
  if (!s.phone) return press(s, '#topnav a[data-page="leavewar"]', tag, 900)
  await press(s, '#burger', null, 700); return press(s, '#drawerNav a[data-page="leavewar"]', tag, 900)
}
for (const [d, size, dz] of [['d', L.DESK, 1.25], ['p', L.PHONE, null]]) {
  L.lot(`wd4-${d}`, 'wd-wd4 v1')
  for (const who of ['ad', 'us']) {
    const s = await L.win(await L.profile({ size, dz })); await L.signIn(s, who)
    await goTo(s, 'leavewar'); await sleep(1500)
    await press(s, TT('lw-tab-balances'), null, 900); await press(s, TT('bal-view-taken'), null, 500); await L.search(s, 'Sab')
    const b0 = await tabs(s)
    await goTo(s, 'help'); await sleep(700)
    await s.page.locator('#bugCat').selectOption({ index: 1 }).catch(() => say('  no cat option'))
    await s.page.locator('#bugText').fill('half-typed words'); await sleep(300); await shot(s, `${d}-${who}-wd4-01-help-filled`)
    await linkLW(s, `${d}-${who}-wd4-02-link`); await sleep(500)
    const c1 = await card(s); await shot(s, `${d}-${who}-wd4-03-card`)
    say('  card', who, JSON.stringify(c1))
    row(`${d}-WD4 ${who}: Leave War link with Help's report half filled -> "Discard what you typed?"`, 'RECORD', c1)
    if (c1.asks) {
      await press(s, '[data-wd4="Keep"]', `${d}-${who}-wd4-04-keep`, 700)
      const k = { page: await s.page.evaluate(() => window.CURPAGE), text: await s.page.evaluate(() => document.getElementById('bugText')?.value), card: (await card(s)).asks }
      check(`${d}-WD4 ${who}: Keep editing stays on Help with the words`, k.page === 'help' && k.text === 'half-typed words' && !k.card, k)
      await linkLW(s, null); await sleep(500); const c2 = await card(s)
      if (c2.asks) { await press(s, '[data-wd4="Discard"]', `${d}-${who}-wd4-05-discard`, 1400); await sleep(600) }
      const st = await tabs(s); await shot(s, `${d}-${who}-wd4-06-after-discard`)
      row(`${d}-WD4 ${who}: Discard -> the Leave War as WA1's EXPECTED (Balances, Days taken, "Sab")`, st.page === 'leavewar' && st.bal === 'true' && st.view === 'taken' && st.q === 'Sab' ? 'PASS' : 'FAIL', { before: b0, after: st })
      // the Help report is gone?
      await goTo(s, 'help'); await sleep(500); row(`${d}-WD4 ${who}: Help's report after Discard`, 'RECORD', { text: await s.page.evaluate(() => document.getElementById('bugText')?.value) })
    }
  }
}
await L.finish()
