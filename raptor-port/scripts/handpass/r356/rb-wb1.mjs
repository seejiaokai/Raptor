// rb-wb1 v1 — WB1: a figure half-typed when he leaves Balances (Saber Reaper's Official bal; Ranger's own CCL; squadron pick while away; entered compare)
//   node scripts/handpass/r356/rb-wb1.mjs --dist D:/raptor-work/356/dist-55ef90f --out D:/raptor-work/356/walk/b
import * as L from './rb-lib.mjs'
const { A, TT, sleep, say, press, shot, shown, row, check } = L
console.log('rb-wb1 v1')

const raw = (s, id) => s.page.evaluate(id => { const e = document.querySelector(`[data-testid="${id}"]`); return e ? (e.tagName === 'INPUT' ? e.value : e.textContent.replace(/\s+/g, ' ').trim()) : null }, id)
const rawAll = (s, pid, kind) => raw(s, `bal-${kind}-${pid}`).then(async v => ({ box: v, war: await raw(s, `bal-war-${pid}`), pend: await raw(s, `bal-pend-${pid}`) }))
const focusId = s => s.page.evaluate(() => document.activeElement ? (document.activeElement.getAttribute('data-testid') || document.activeElement.id || document.activeElement.tagName) : null)
const winText = s => s.page.evaluate(() => { const w = [...document.querySelectorAll('[data-testid="person-window"], [role="dialog"], .pw, .person-window')].find(e => e.getBoundingClientRect().width > 1); return w ? w.textContent.replace(/\s+/g, ' ').trim().slice(0, 600) : null })

async function openBal(s, search) {
  await A.go(s, 'leavewar').catch(() => {})
  await L.toBal(s)
  if (search) {
    if (s.phone && !(await shown(s, TT('bal-search')))) await press(s, TT('bal-search-open'), null, 500)
    await A.typeIn(s, TT('bal-search'), search); await sleep(500)
  }
}
async function readPersonAndGrid(s, pid, tag, kindLabel) {
  // person window by tapping the name on Balances
  await press(s, TT(`bal-name-${pid}`), `${tag}-pw`, 900)
  const t = await s.page.evaluate(() => { const ds = [...document.querySelectorAll('[role="dialog"], [data-testid*="person"]')].filter(e => e.getBoundingClientRect().width > 100 && e.getBoundingClientRect().height > 100); return ds.map(e => (e.dataset.testid || e.className) + ' :: ' + e.textContent.replace(/\s+/g, ' ').trim().slice(0, 500)).slice(0, 2) })
  say('  person window:', t)
  await s.page.keyboard.press('Escape'); await sleep(400)
  if (await shown(s, TT('person-close'))) await press(s, TT('person-close'), null, 400)
  await press(s, TT('lw-tab-grid'), `${tag}-grid`, 1000)
  const g = await s.page.evaluate(pid => { const r = document.querySelector(`[data-testid="row-${pid}"]`); return r ? r.textContent.replace(/\s+/g, ' ').trim().slice(0, 160) : null }, pid)
  say('  grid row:', g)
  return { pw: t, grid: g }
}

async function figureLeave(s, who, user, cs, kind, tag, { enter = false, pick = false } = {}) {
  const T0 = Date.now(); const ts = () => `+${Date.now() - T0}ms`
  await A.signIn(s, user)
  await openBal(s, cs)
  const pid = await L.pidOf(s, cs)
  say(`  ${tag}: pid`, pid)
  if (!pid) { row(`${tag}`, 'NOT WALKED', 'no person ' + cs); return }
  const sel = TT(`bal-${kind}-${pid}`)
  if (!(await shown(s, sel))) { row(tag, 'NOT WALKED', `box ${kind} not drawn for ${cs} (locked or typed?)`); return }
  const before = await rawAll(s, pid, kind)
  await shot(s, `${tag}-0-before`)
  await press(s, sel, null, 300)
  await s.page.keyboard.press('Control+A'); await s.page.keyboard.type('12', { delay: 40 }); await sleep(400)
  const typed = await rawAll(s, pid, kind); const f0 = await focusId(s)
  await shot(s, `${tag}-1-typed`)
  if (enter) { await s.page.keyboard.press('Enter'); await sleep(600) }
  const entered = enter ? await rawAll(s, pid, kind) : null
  // leave
  await L.goTo(s, 'help'); await sleep(300)
  const away0 = await rawAll(s, pid, kind)
  if (pick) { await L.pickVia(s, 149, `${tag}-2b-149`); await sleep(1200) }
  await shot(s, `${tag}-2-help`)
  await sleep(4000)
  const away1 = await rawAll(s, pid, kind)
  if (pick) { await L.pickVia(s, 142, `${tag}-2c-142`); await sleep(1200) }
  const f1 = await focusId(s)
  await L.goTo(s, 'leavewar'); await sleep(1500)
  const back = await rawAll(s, pid, kind); const fb = await focusId(s)
  await shot(s, `${tag}-3-back`)
  const bb = await L.bal(s)
  const sink = await readPersonAndGrid(s, pid, tag + '-4', kind)
  say(`  ${tag} RESULT`, JSON.stringify({ before, typed, f0, entered, away0, away1, f1, back, fb, bb: { tab: bb.page }, sink }))
  const saved = (typed.box === '12' || away0.box === '12') && away0.war !== before.war
  row(tag, 'RECORD', { before, typedInBox: typed, focusWhileTyped: f0, afterEnter: entered, awayRightAfterLeaving: away0, awayAfter4s: away1, backInBox: back, focusOnReturn: fb, personWindowAndGrid: sink, warChangedWhenLeaving: away0.war !== before.war }, [])
}

for (const size of [{ ...A.DESK }, A.PHONE]) {
  const d = size.touch ? 'p' : 'd'
  A.lot(`wb1-saber-${d}`, 'rb-wb1 v1'); { const s = await L.newRun(size); await figureLeave(s, 'Saber', 'ad', 'Reaper', 'LVE', `${d}-saber`) }
  A.lot(`wb1-saberE-${d}`, 'rb-wb1 v1'); { const s = await L.newRun(size); await figureLeave(s, 'Saber', 'ad', 'Reaper', 'LVE', `${d}-saberE`, { enter: true }) }
  A.lot(`wb1-ranger-${d}`, 'rb-wb1 v1'); { const s = await L.newRun(size); await figureLeave(s, 'Ranger', 'us', 'Ranger', 'CCL', `${d}-ranger`) }
  A.lot(`wb1-pick-${d}`, 'rb-wb1 v1'); { const s = await L.newRun(size); await figureLeave(s, 'Saber', 'ad', 'Reaper', 'LVE', `${d}-pick`, { pick: true }) }
}
await A.finish()
