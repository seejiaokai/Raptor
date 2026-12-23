// rc-wb7 v1 — WB7: the period (View), other squadrons' periods, the Holidays list's new-period offer with Balances left up
import * as L from './rc-lib.mjs'
const { A, TT, sleep, say, press, shot, shown, row } = L
console.log('rc-wb7 v1')
const head = async s => (await L.val(s, TT('bal-taken-head'))) || (await s.page.evaluate(() => { const m = document.body.innerText.match(/DAYS TAKEN IN [A-Z0-9 -]+/i); return m ? m[0] : null }))
const opts = s => s.page.evaluate(() => [...document.querySelectorAll('[data-testid="war-picker"] option')].map(o => ({ v: o.value, t: o.textContent.trim(), sel: o.selected })))
const full = async s => ({ ...(await L.snap(s)), head: await head(s), picker: await s.page.evaluate(() => { const e = document.querySelector('[data-testid="war-picker"]'); return e ? e.options[e.selectedIndex]?.textContent.trim() : null }), first: (await L.bal(s)).first })
const days = async (s, d, n) => { await L.toBal(s, null); await press(s, TT('bal-view-taken'), n, 700); await L.searchOpen(s); await A.typeIn(s, TT('bal-search'), 'Reaper'); await sleep(500) }

for (const size of [{ ...A.DESK }, A.PHONE]) {
  const d = size.touch ? 'p' : 'd'
  A.lot(`wb7-${d}`, 'rc-wb7 v1')
  // ---- a: View -> another period on the page, then away and back
  {
    const s = await L.newRun(size); await A.signIn(s, 'ad'); await days(s, d, `${d}-wb7-a-00`)
    const o = await opts(s); say('  periods', JSON.stringify(o))
    const a0 = await full(s)
    const other = o.find(x => !x.sel && x.v !== '\u0000new')
    if (!other) row(`${d}-WB7a`, 'NOT WALKED', { reason: 'no other period', o })
    else {
      await A.selectIn(s, TT('war-picker'), other.v); await sleep(900); await shot(s, `${d}-wb7-a-01-other-period`)
      const a1 = await full(s)
      await L.goTo(s, 'help'); await sleep(500); await L.goTo(s, 'leavewar'); await sleep(1400); await shot(s, `${d}-wb7-a-02-back`)
      const a2 = await full(s)
      // and the other way: the original period away and back
      await A.selectIn(s, TT('war-picker'), o.find(x => x.sel).v); await sleep(900)
      const a3 = await full(s)
      row(`${d}-WB7a period changed on the page, then away`, 'RECORD', { periods: o.map(x => x.t), start: a0, afterPick: a1, backAfterTrip: a2, pickedBack: a3, expect: 'heading follows the period; words RECORD; away and back the same period' })
      L.check(`${d}-WB7a heading follows the period`, a1.head !== a0.head && /DAYS TAKEN/i.test(a1.head || ''), { a0: a0.head, a1: a1.head })
      L.check(`${d}-WB7a away and back keeps the period`, a2.picker === a1.picker && a2.head === a1.head && a2.viewTaken === 'true', a2)
    }
  }
  // ---- b: other squadrons (149 with its own periods, 150 new with none)
  {
    const s = await L.newRun(size); await A.signIn(s, 'ad')
    await A.adminCat(s, 'Squadrons'); const have150 = await shown(s, '#sqNew')
    const m = await A.newSquadron(s, 150, 'Hunter · 142', { name: `${d}-wb7-b-00-new150` }).catch(e => ({ err: String(e).slice(0, 100) }))
    say('  new150', JSON.stringify(m))
    await days(s, d, `${d}-wb7-b-01-142`)
    const b0 = await full(s)
    for (const n of [149, 150, 142]) {
      await L.pickVia(s, n, `${d}-wb7-b-pick-${n}`); await sleep(1100)
      const onLw = await s.page.evaluate(() => window.CURPAGE)
      const bn = await full(s); await shot(s, `${d}-wb7-b-${n}-after`)
      const noPeriod = await s.page.evaluate(() => /No leave period yet/.test(document.body.innerText))
      await L.goTo(s, 'help'); await sleep(400); await L.goTo(s, 'leavewar'); await sleep(1300); await shot(s, `${d}-wb7-b-${n}-back`)
      const bb = await full(s)
      row(`${d}-WB7b squadron ${n}`, 'RECORD', { fromBalances142: b0, onPage: onLw, afterPick: bn, noPeriodWords: noPeriod, backAfterTrip: bb, optsHere: await opts(s) })
    }
  }
  // ---- c: the Holidays list's new-period offer with Balances left up
  for (const end of ['cancel', 'create']) {
    const s = await L.newRun(size); await A.signIn(s, 'ad'); await days(s, d, null)
    const c0 = await full(s)
    await L.goTo(s, 'inputs'); await sleep(900)
    await press(s, TT('in-gear'), `${d}-wb7-c-${end}-01-gear`, 700)
    await press(s, TT('iset-days'), `${d}-wb7-c-${end}-02-cal`, 800)
    await press(s, TT('days-tab-holidays'), null, 600); if (!(await shown(s, TT('hol-year')))) say('  holidays tab not shown')
    let found = null
    for (let i = 0; i < 6 && !found; i++) {
      found = await s.page.evaluate(() => { const b = document.querySelector('[data-testid^="hol-new-period-"]'); if (b) { b.setAttribute('data-rcnp', '1'); return b.textContent.trim() } const c = document.querySelector('[data-testid="hol-create-year"]'); return c ? 'CREATE-YEAR:' + c.textContent : null })
      if (!found) { await press(s, TT('hol-next'), null, 300) }
    }
    await shot(s, `${d}-wb7-c-${end}-03-year`)
    if (!found || /^CREATE-YEAR/.test(found)) { row(`${d}-WB7c ${end}`, 'RECORD', { reason: 'no partly-covered year offered "Add a period for…"', found, year: await L.val(s, TT('hol-year')) }); continue }
    await press(s, '[data-rcnp="1"]', `${d}-wb7-c-${end}-04-offer`, 1200)
    const c1 = { ...(await L.snap(s)), sheet: await shown(s, TT('war-sheet')), sheetOnTop: await L.onTop(s, TT('war-sheet')), name: await L.val(s, TT('war-name')), createDrawn: await shown(s, TT('war-create')) }
    await shot(s, `${d}-wb7-c-${end}-05-sheet`)
    let c2 = null
    if (end === 'cancel') { await press(s, TT('war-cancel'), `${d}-wb7-c-cancel-06`, 900); c2 = await full(s) }
    else { await press(s, TT('war-create'), `${d}-wb7-c-create-06`, 1400); c2 = { ...(await full(s)), opts: await opts(s) }; await press(s, TT('lw-tab-balances'), `${d}-wb7-c-create-07-balances`, 800); c2.afterBalPress = await full(s) }
    row(`${d}-WB7c new-period offer then ${end}`, 'RECORD', { balancesBefore: c0, offerPressed: found, withSheet: c1, afterEnd: c2 })
    L.check(`${d}-WB7c New-period window in sight and usable (${end})`, c1.sheet && c1.sheetOnTop && c1.createDrawn, c1)
  }
}
await A.finish()
