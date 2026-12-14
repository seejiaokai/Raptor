// p-follow v1 - re-walker P (chat 219): two reads the main walk could not make on screen.
//  F-R1b  R1b again (Ranger's row Save pressed in the gap): what that Save wrote - Ranger's row on 142's Users opened
//         afterwards, its Role box read and pictured.
//  F-R4 / F-R4c / F-R2  the Post in day of the man added: neither his Users row nor Quals draws a post-in date, so the
//         saved record is read (a read of the browser's saved data, not a screen road) beside the screen.
import * as L from './p-lib.mjs'
const { say, J, scen, tap, shot, noteNow, noteLog, said, saidAt, count, formNow, NDAY, N1 } = L
say('p-follow v1')
const W = await L.world()
const RECEIPT = cs => new RegExp('^' + cs + ' added')
/* every saved record that names the callsign, and every saved record keyed by his id */
const saved = (s, cs) => s.page.evaluate(cs => {
  const ks = Object.keys(localStorage)
  const pk = ks.find(k => k.startsWith('raptor:people/') && (() => { try { return JSON.parse(localStorage.getItem(k)).cs === cs } catch { return false } })())
  if (!pk) return { person: null }
  const pid = pk.slice('raptor:people/'.length)
  const rel = ks.filter(k => k !== pk && (k.endsWith(':' + pid) || k.endsWith('/' + pid) || (localStorage.getItem(k) || '').includes('"' + pid + '"'))).map(k => k + ' = ' + (localStorage.getItem(k) || '').slice(0, 260))
  return { pid, person: localStorage.getItem(pk).slice(0, 300), rel: rel.slice(0, 12) }
}, cs)

await scen('F-R1b', { state: W, move: { pid: 'stiff', to: '150' } }, async s => {
  await L.adminCat(s, 'Users')
  const rowR = () => s.page.locator('#page-admin [data-person="bane"]').first()
  await tap(s, rowR().locator('.acc-tap').first(), 'ranger-row', 600)
  const before = await s.page.evaluate(() => document.querySelector('#page-admin #accEdRole')?.value)
  await tap(s, '#accEdRole', 'ranger-role', 250); await s.page.selectOption('#accEdRole', 'admin'); await s.page.waitForTimeout(250)
  await tap(s, s.page.locator('.acc-row.req').filter({ hasText: 'Newface' }).locator('[data-approve]').first(), 'give-Newface', 600)
  await tap(s, '#apvCat', 'give-cat', 250); await s.page.selectOption('#apvCat', 'OCU'); await s.page.waitForTimeout(250)
  await L.openAdd(s); await L.fullForm(s, 'Bandit')
  await shot(s, 'before')
  const pre = (await noteLog(s)).length
  await L.gapAt(s)
  await tap(s, s.page.locator('#accEdSave').first(), 'press-rowSave', 400)
  const nn = await noteNow(s)
  await s.page.clock.resume(); await L.sleep(15000)
  const log = said((await noteLog(s)).slice(pre))
  await L.pick(s, '142'); await L.adminCat(s, 'Users')
  await tap(s, rowR().locator('.acc-tap').first(), 'ranger-row-after', 700)
  const after = await s.page.evaluate(() => ({ role: document.querySelector('#page-admin #accEdRole')?.value ?? null, row: document.querySelector('#page-admin [data-person="bane"]')?.innerText.replace(/\s+/g, ' ').slice(0, 260) }))
  await s.page.locator('#page-admin [data-person="bane"]').first().scrollIntoViewIfNeeded()
  await shot(s, 'ranger-after')
  const rec = await s.page.evaluate(() => localStorage.getItem('raptor:people/bane')?.slice(0, 300))
  return { ok: null, saw: `Ranger's Role before ${before} -> admin chosen; Save in the gap: note ${J(nn.text)}; log ${J(log)}; Ranger's row on 142 afterwards: ${J(after)}; his saved record ${rec}` }
})

async function addOn142(s, { pick17 = false } = {}) {
  await L.adminCat(s, 'Users'); await L.openAdd(s); await L.fullForm(s, 'Bandit')
  if (pick17) await L.pickDay(s, '2026-07-17')
  await shot(s, 'before')
  const pre = (await noteLog(s)).length
  await L.gapAt(s, '2026-07-16T00:00:00.300', '2026-07-15T23:59:50')
  await tap(s, '#accAdd', 'add1', 500)
  const n1 = await noteNow(s), f1 = await formNow(s)
  await s.page.clock.resume(); await L.sleep(6000)
  let n2 = null
  if (!pick17) { await tap(s, '#accAdd', 'add2', 500); n2 = await noteNow(s) }
  await L.sleep(3000)
  return { n1, f1, n2, log: saidAt((await noteLog(s)).slice(pre)) }
}
await scen('F-R4', { state: W }, async s => {
  const r = await addOn142(s)
  const sv = await saved(s, 'Bandit')
  return { ok: null, saw: `press 1 ${J(r.n1.text)}, Post in ${r.f1.postIn}; press 2 ${J(r.n2?.text)}; log ${J(r.log)}; saved: ${J(sv)}` }
})
await scen('F-R4c', { state: W }, async s => {
  const r = await addOn142(s, { pick17: true })
  const sv = await saved(s, 'Bandit')
  return { ok: null, saw: `press 1 ${J(r.n1.text)}, form after ${J(r.f1)}; log ${J(r.log)}; saved: ${J(sv)}` }
})
await scen('F-R2', { state: W, move: { pid: 'stiff', to: '150' } }, async s => {
  await L.pick(s, '150'); await L.adminCat(s, 'Users'); await L.openAdd(s); await L.fullForm(s, 'Bandit')
  await L.jumpTo(s, '2026-07-15T23:59:57'); await L.sleep(7000)
  await tap(s, '#accAdd', 'add', 500)
  const n = await noteNow(s)
  const sv = await saved(s, 'Bandit')
  return { ok: null, saw: `after midnight (running), Add: ${J(n.text)}; saved: ${J(sv)}` }
})
await L.closeAll()
say('p-follow done')
