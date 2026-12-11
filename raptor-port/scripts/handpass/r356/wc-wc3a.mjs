// wc-wc3a v2 (walker C, chat 357, 11 Dec 26) — WC3 (a): the Calendar's new-period offer with Balances left up. RECORD only (the host's later message: this build has the old timing)
//   node scripts/handpass/r356/wc-wc3a.mjs --dist D:/raptor-work/357/dist-2bb2ac5 --out D:/raptor-work/357/walk/c/wc3a
import * as L from './rc-lib.mjs'
const { A, TT, sleep, say, press, shot, shown, row } = L
console.log('wc-wc3a v2')
const opts = s => s.page.evaluate(() => [...document.querySelectorAll('[data-testid="war-picker"] option')].map(o => o.textContent.trim() + (o.selected ? '*' : '')))
const full = async s => ({ ...(await L.snap(s)), sheet: await shown(s, TT('war-sheet')), sheetOnTop: await L.onTop(s, TT('war-sheet')), name: await L.val(s, TT('war-name')), dates: await s.page.evaluate(() => [...document.querySelectorAll('[data-testid="war-sheet"] input')].map(i => i.value).join('|')), calWin: await shown(s, TT('days-tabs')), opts: await opts(s) })
for (const size of [{ ...A.DESK }, A.PHONE].filter(z => !process.env.WC3A_ONLY || (process.env.WC3A_ONLY === 'p') === !!z.touch)) {
  const d = size.touch ? 'p' : 'd'
  A.lot(`wc3a-${d}`, 'wc-wc3a v2')
  for (const end of ['cancel', 'create']) {
    const s = await L.newRun(size); await A.signIn(s, 'ad')
    // set-up (v2): a short period JAN - MAR 28, so a 2028 holiday later in the year is a PARTLY covered year (the "Add a period for…" offer), then back to JAN - DEC 26
    await L.goTo(s, 'leavewar'); await sleep(1400)
    if (await shown(s, TT('lw-tab-grid'))) await press(s, TT('lw-tab-grid'), null, 800)
    await A.selectIn(s, TT('war-picker'), '\u0000new'); await sleep(900)
    await press(s, TT('war-day-2028-01-01'), null, 500); await press(s, TT('war-next'), null, 400); await press(s, TT('war-next'), null, 400)
    await press(s, TT('war-day-2028-03-31'), `${d}-wc3a-${end}-00-newwar`, 500); await press(s, TT('war-create'), null, 1500)
    say('  after create-short-war picker', JSON.stringify(await opts(s)))
    await A.selectIn(s, TT('war-picker'), { label: 'JAN - DEC 26' }); await sleep(1000)
    await L.toBal(s, null); await L.searchOpen(s); await A.typeIn(s, TT('bal-search'), 'Reaper'); await sleep(500)
    const c0 = await full(s)
    await L.goTo(s, 'inputs'); await sleep(900)
    await press(s, TT('in-gear'), null, 700)
    await press(s, TT('iset-days'), null, 800)
    await press(s, TT('days-tab-holidays'), `${d}-wc3a-${end}-01-hol`, 700)
    await press(s, TT('hol-add'), null, 700)
    await A.typeIn(s, TT('hol-name'), 'Walk 2028')
    for (let i = 0; i < 21; i++) await press(s, TT('holcal-next'), null, 250)
    const day = TT('holcal-day-2028-09-20'); say('  2028 day drawn', await shown(s, day), await L.val(s, TT('holcal-title')))
    await press(s, day, `${d}-wc3a-${end}-02-day`, 600)
    await press(s, TT('hol-save'), `${d}-wc3a-${end}-03-saved`, 1000)
    let found = null
    for (let i = 0; i < 6 && !found; i++) {
      found = await s.page.evaluate(() => { const b = [...document.querySelectorAll('[data-testid^="hol-new-period-"], [data-testid="hol-create-year"], button')].find(e => e.getBoundingClientRect().width > 1 && (e.dataset.testid || '').match(/hol-(new-period|create-year)/) || /Add a (leave )?period for/.test(e.textContent) && e.getBoundingClientRect().width > 1); if (b) { b.setAttribute('data-rcnp', '1'); return b.dataset.testid + '|' + b.textContent.trim() } return null })
      if (!found) await press(s, TT('hol-next'), null, 300)
    }
    say('  offer', found, 'year', await L.val(s, TT('hol-year')))
    await shot(s, `${d}-wc3a-${end}-04-offer`)
    if (!found) { row(`${d}-WC3a ${end}`, 'NOT WALKED', { reason: 'no offer button found', c0 }); await s.p.ctx.close(); continue }
    await press(s, '[data-rcnp="1"]', `${d}-wc3a-${end}-05-offer-pressed`, 1300)
    const c1 = await full(s); await shot(s, `${d}-wc3a-${end}-06-window-up`)
    let c2 = null, c3 = null
    if (end === 'cancel') { await press(s, TT('war-cancel'), `${d}-wc3a-cancel-07`, 900); c2 = await full(s); await shot(s, `${d}-wc3a-cancel-08-after`) }
    else { await press(s, TT('war-create'), `${d}-wc3a-create-07`, 1500); c2 = await full(s); await shot(s, `${d}-wc3a-create-08-after`); await press(s, TT('lw-tab-balances'), `${d}-wc3a-create-09-balances`, 900); c3 = await full(s) }
    row(`${d}-WC3a new-period offer from the Calendar, then ${end} (RECORD: what stands under the window, and after)`, 'RECORD', { balancesBefore: c0, offerPressed: found, whileWindowUp: c1, afterEnd: c2, afterBalancesPressed: c3 })
    await s.p.ctx.close()
  }
}
await A.finish()
