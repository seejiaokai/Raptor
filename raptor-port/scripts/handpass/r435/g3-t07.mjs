// g3-t07 v1 — [2TAB] gate; G3-34 (a stale tab writes after the replacement); G3-13 (another man's bid); G3-17 (Changes). Both sizes (--phone).
import * as G from './g3-world.mjs'
const { sleep, say, press, T } = G
console.log('g3-t07 v1')
const phone = process.argv.includes('--phone'); const d = G.tag({ phone })
G.lot('t07-' + d, 'g3-t07 v1')
const OUT = `D:/raptor-work/435/walks/g3/t07-${d}/`
const p = await G.mkP(phone); const t1 = await G.win(p)
const picOf = (s, n) => G.shot(s, `${d}-${n}`).then(f => OUT + f)
const sec = async (name, fn) => { try { await fn() } catch (e) { say('  SECTION FAILED', name, String(e).slice(0, 300)); G.row(`${d}-${name}`, 'NOT WALKED', 'script stopped: ' + String(e).slice(0, 200)); } }
const refusedN = i => (i || '').split('|').filter(x => /\.s-r\./.test(x)).length
const short = i => (i || '').replace(/\{[^}]*\}/g, m => '{' + ((/s-(\w)/.exec(m) || [])[1] || '') + ((/whole|top|bot/.exec(m) || [''])[0]) + '}')
// world: Ranger refused 10 Feb (Wedding) and 12 Feb (stale-tab day), Piston refused 10 Feb
const pid = await G.worldList(t1, [{ iso: '2026-02-10', remark: 'Wedding' }, { iso: '2026-02-19', remark: 'Stale' }])
await G.signIn(t1, 'ad'); await G.lw(t1, '2026-02-10')
const pump = await G.gridPid(t1, 'Piston'); say('Piston id', pump)
await sec('setup Piston refused', async () => {
  await G.tapCell(t1, pump, '2026-02-10', null)
  await press(t1, T('bid-LL'), null, 1100); await G.closeSheet(t1)
  say('  Piston after S placed LL:', short(await G.cellInfo(t1, pump, '2026-02-10')))
  await G.refuse(t1, pump, '2026-02-10')
  say('  Piston after refuse:', short(await G.cellInfo(t1, pump, '2026-02-10')))
})
G.row(`${d}-[2TAB] gate: does tab 1's edit reach tab 2 without a reload?`, 'RECORD', 'Probe (g3-probe10): two tabs of one browser world, tab 1 Hunter (admin) deleted Ranger\'s refused LL; tab 2 (Ranger) still showed LL after 3 s and after being brought to the front. Edits do NOT reach another tab without a reload (walk-scripts section 3). Undo lists also clear at sign-out and reload (D148), so rows G3-27 to G3-33 cannot stand in one tab.')
// G3-34: tab 2 opened before tab 1's replacement
await sec('G3-34', async () => {
  const t2 = await G.win(p)
  await G.signIn(t2, 'ad2'); await G.lw(t2, '2026-02-19')
  const before2 = short(await G.cellInfo(t2, pid, '2026-02-19'))
  // tab 1 (Saber): places OL over the refused LL on 12 Feb
  await G.lw(t1, '2026-02-19')
  await G.tapCell(t1, pid, '2026-02-19', `${d}-34-t1-tap`)
  await press(t1, T('bid-OL'), `${d}-34-t1-OL`, 1200)
  if (await G.shown(t1, T('bid-OL'))) await press(t1, T('bid-OL'), null, 1200)
  await G.closeSheet(t1)
  const t1cell = short(await G.cellInfo(t1, pid, '2026-02-19'))
  // tab 2 (Hunter, stale): the refused bid is still drawn; edits its words and presses Approve on it
  await G.tapCell(t2, pid, '2026-02-19', `${d}-34-t2-tap`)
  const sheet2 = (await G.sheetText(t2) || '').slice(0, 240)
  const rm = await G.shown(t2, T('bid-remarks'))
  let wrote = null
  if (rm) { await t2.page.locator(T('bid-remarks')).fill('Stale edit'); await t2.page.locator(T('bid-remarks')).blur(); await sleep(500); wrote = 'remarks typed' }
  const ap = await G.boxOf(t2, T('decide-approve'))
  if (ap) { await press(t2, T('decide-approve'), `${d}-34-t2-approve`, 1000); wrote = (wrote || '') + ' + Approve pressed' }
  await G.closeSheet(t2)
  const t2cell = short(await G.cellInfo(t2, pid, '2026-02-19'))
  const r1 = await G.recs(t1), r2 = await G.recs(t2)
  const keysBefore = Object.keys(r1).length
  // reload both
  await t1.page.reload(); await sleep(1500); await t2.page.reload(); await sleep(1500)
  for (const t of [t1, t2]) { await sleep(1500); if (await G.shown(t, '#luser')) { say('  after reload the sign-in card shows'); await G.signIn(t, 'ad'); await G.lw(t, '2026-02-19') } else if (await G.shown(t, T('month-FEB'))) await press(t, T('month-FEB'), null, 900); else await G.lw(t, '2026-02-19') }
  const a1 = short(await G.cellInfo(t1, pid, '2026-02-19')), a2 = short(await G.cellInfo(t2, pid, '2026-02-19')); say('  after reload: 10th', short(await G.cellInfo(t1, pid, '2026-02-10')), '13th', short(await G.cellInfo(t1, pid, '2026-02-13')), 'month', await G.pageText(t1, T('grid-year')), 'cells drawn', await t1.page.evaluate(() => document.querySelectorAll('[data-testid^="cell-"]').length))
  const recsAfter = await G.recs(t1); say('  ls keys sample', (await G.lsKeys(t1)).filter(k => /leave/i.test(k)).slice(0, 12))
  const relevant = Object.entries(recsAfter).filter(([k, v]) => /2026-02-19|bane/.test(k + v)).map(([k, v]) => k.slice(-40) + ' => ' + v.slice(0, 160))
  G.check(`${d}-G3-34 a tab opened before the replacement writes after it: the replaced bid must not come back, the new leave must stay`, !/LL/.test(a1) && /OL/.test(a1), { staleTabBefore: before2, tab1AfterOL: t1cell, tab2SawAfterItsOwnWrites: t2cell, tab2Window: sheet2, tab2Did: wrote, afterReloadTab1: a1, afterReloadTab2: a2, refusedBack: refusedN((await G.cellInfo(t1, pid, '2026-02-19'))) > 0, savedRecords: relevant.slice(0, 6), recordKeyCount: Object.keys(recsAfter).length }, [await picOf(t1, '34-t1-after-reload'), await picOf(t2, '34-t2-after-reload')])
  await t2.page.close()
})
// G3-13: S places leave for Ranger only; R looks at Piston's Tue
await sec('G3-13', async () => {
  await G.swap(t1, 'ad'); await G.lw(t1, '2026-02-10')
  const pistonBefore = short(await G.cellInfo(t1, pump, '2026-02-10'))
  await G.tapCell(t1, pid, '2026-02-10', `${d}-13-tap-ranger`)
  await press(t1, T('bid-OL'), `${d}-13-OL`, 1200)
  if (await G.shown(t1, T('bid-OL'))) await press(t1, T('bid-OL'), null, 1200)
  await G.closeSheet(t1)
  const r = short(await G.cellInfo(t1, pid, '2026-02-10')), pi = short(await G.cellInfo(t1, pump, '2026-02-10'))
  await G.swap(t1, 'us'); await G.lw(t1, '2026-02-10')
  await G.tapCell(t1, pump, '2026-02-10', `${d}-13-R-views-Piston`)
  const sheet = (await G.sheetText(t1) || 'no window').slice(0, 300)
  const btns = await t1.page.evaluate(() => ['bid-LL', 'bid-OL', 'decide-refuse', 'decide-approve', 'bid-refused-note'].filter(t => [...document.querySelectorAll(`[data-testid="${t}"]`)].some(e => e.getBoundingClientRect().width > 1)))
  G.check(`${d}-G3-13 Piston's refused bid untouched; R sees it read only, no note, no leave buttons`, pi === pistonBefore && /OL/.test(r) && !btns.length, { rangerAfter: r, pistonBefore, pistonAfter: pi, rWindowOnPiston: sheet, controlsShown: btns }, [await picOf(t1, '13-R-on-Piston')])
  await G.closeSheet(t1)
})
// G3-17: the schedule's Changes window
await sec('G3-17', async () => {
  await G.swap(t1, 'ad')
  await G.goTo(t1, 'editsched'); await sleep(1500)
  const has = await G.boxOf(t1, '#histBtn')
  if (!has) { G.row(`${d}-G3-17 Changes`, 'NOT WALKED', 'the Changes button (#histBtn) is not drawn for this size'); return }
  await press(t1, '#histBtn', `${d}-17-changes`, 1000)
  const txt = await t1.page.evaluate(() => (document.querySelector('.chgwin')?.textContent || '').replace(/\s+/g, ' '))
  const allBtn = await G.boxByText(t1, '.chgwin', /^All changes/, 'button')
  if (allBtn) await press(t1, allBtn, `${d}-17-all`, 900)
  const txt2 = await t1.page.evaluate(() => (document.querySelector('.chgwin')?.textContent || '').replace(/\s+/g, ' '))
  G.row(`${d}-G3-17 Changes window (schedule): any Leave War replacement line`, 'RECORD', { openedText: txt.slice(0, 300), allChanges: txt2.slice(0, 500), mentionsRanger: /Ranger/.test(txt2), mentionsReplace: /replac/i.test(txt2) }, [await picOf(t1, '17-changes-all')])
})
await G.finish()
