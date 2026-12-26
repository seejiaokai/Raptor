// g1-e v1 (walker G1) — G1-27 (sign-out with typed work), G1-28 (shared computer), G1-37 (Logout twice), one size per run
import * as G from './g1-lib.mjs'
const { sleep, say, press, shot, check, row, T } = G
console.log('g1-e v1'); const J = JSON.stringify
const sz = (process.argv.find(a => a.startsWith('--size=')) || '--size=d').slice(7)
G.lot(`e-${sz}`, 'g1-e v1')
const s = await G.mk(sz)
const N = x => `${sz}-${x}`
const phone = s.phone
/* press Logout as a person does: the top bar's, or the phone's menu */
async function logoutPress(tag) {
  if (phone) { if (!(await G.shown(s, '#drawerLogout'))) await press(s, '#burger', null, 600); return press(s, '#drawerLogout', tag, 900) }
  return press(s, '#logout', tag, 900)
}
/* the question on screen: its words and buttons (any visible element naming "Discard") */
const question = () => s.page.evaluate(() => {
  const vis = e => { const b = e.getBoundingClientRect(); return b.width > 1 && b.height > 1 && getComputedStyle(e).visibility !== 'hidden' }
  const hit = [...document.querySelectorAll('body *')].filter(e => vis(e) && e.children.length < 6 && /Discard what you typed/i.test(e.textContent)).pop()
  if (!hit) return null
  let box = hit; for (let i = 0; i < 4 && box.parentElement && box.querySelectorAll('button').length < 2; i++) box = box.parentElement
  return { text: box.innerText.replace(/\s+/g, ' ').slice(0, 300), buttons: [...box.querySelectorAll('button')].filter(vis).map(b => b.textContent.trim()) }
})
async function pressQ(re, tag) {
  const b = await s.page.evaluate(src => { const rx = new RegExp(src, 'i'); const e = [...document.querySelectorAll('button')].find(b => { const r = b.getBoundingClientRect(); return r.width > 1 && r.height > 1 && rx.test(b.textContent.trim()) }); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height } }, re)
  if (!b) { say('  no button', re); return null }
  return press(s, b, tag, 900)
}
const where = () => s.page.evaluate(() => ({ login: !!(document.getElementById('luser') && document.getElementById('luser').getBoundingClientRect().width > 1), picker: !!document.querySelector('[data-testid="bid-picker"]'), remarks: (document.querySelector('[data-testid="bid-remarks"]') || {}).value ?? null }))
const recs5 = async () => (await G.recs(s, s.pid)).filter(r => /2026-02-(05|23)/.test(r.date)).map(r => `${r.date} ${r.code} ${r.state}${r.remarks ? ' "' + r.remarks + '"' : ''} docs${(r.docIds || []).length}`)

/* world: Ranger's refused whole day 5 (Wedding + file), pending day 23 */
await G.signInWar(s, 'us')
await G.place(s, 5, { remark: 'Wedding', files: ['a1'], tag: N('w5') })
await G.place(s, 23, { tag: N('w23') })
await G.swapTo(s, 'ad'); await G.refuse(s, 5, N('s5')); await G.swapTo(s, 'us')
const base = await recs5(); say('  base', J(base))
/* (a) words and a file for a new bid on the refused day, Sign out */
await G.openDay(s, 5, N('a-open')); await G.setRemarks(s, 'Dentist new'); await G.blurRemarks(s); await G.attach(s, 'a2')
await logoutPress(N('a-logout1'))
const q1 = await question(); const w1 = await where(); await shot(s, N('G1-27a-question'))
row(N('G1-27a Sign out with typed words + a file on a refused day: "Discard what you typed?" asked'), q1 ? 'PASS' : 'FAIL', { question: q1, where: w1 })
if (q1) {
  await pressQ('Keep editing', N('a-keep'))
  const w2 = await where(); await shot(s, N('G1-27a-after-keep'))
  row(N('G1-27a Keep editing leaves the draft'), w2.picker && w2.remarks === 'Dentist new' ? 'PASS' : 'FAIL', { where: w2 })
  await logoutPress(N('a-logout2'))
  const q2 = await question()
  await pressQ('^Discard', N('a-discard'))
  await sleep(1500)
  const w3 = await where(); await shot(s, N('G1-27a-after-discard'))
  row(N('G1-27a "Discard" in the sign-out question: does it finish the sign-out? (EXPECTED "Discard and finish")'), w3.login ? 'PASS' : 'FAIL', { q2, where: w3, buttonsWere: q2 && q2.buttons })
  if (!w3.login) { await logoutPress(N('a-logout3')); await sleep(1500); const w4 = await where(); row(N('G1-27a Logout pressed again after Discard: signs out, no second question'), w4.login ? 'PASS' : 'RECORD', { where: w4, q: await question() }) }
  await G.signInWar(s, 'ad')
  const afterAd = await recs5()
  row(N('G1-27a Discard leaves the refused bid unchanged (RECORD if changed: D4115 open)'), J(afterAd) === J(base) ? 'PASS' : 'RECORD', { base, after: afterAd })
  await G.swapTo(s, 'us')
  await G.openDay(s, 5, N('a-next-person'))
  const nx = await G.snap(s)
  row(N('G1-27a the next person sees no draft'), nx && nx.remarks === '' ? 'PASS' : 'FAIL', { remarksBox: nx && nx.remarks, doc: nx && nx.doc })
  await shot(s, N('G1-27a-next-person'), T('bid-picker')); await G.closeWin(s)
}
/* (b) typed in a pending bid's box without leaving it */
await G.openDay(s, 23, N('b-open'))
await G.setRemarks(s, 'Pending words')
await logoutPress(N('b-logout'))
const qb = await question(); const wb = await where(); await shot(s, N('G1-27b-after-logout'))
row(N('G1-27b typed in a pending bid, box not left, then Sign out: asked or saved (RECORD)'), 'RECORD', { question: qb, where: wb, recsAfter: await recs5() })
if (qb) await pressQ('^Discard', N('b-discard')); await sleep(1500)
let wbl = await where()
if (!wbl.login) { await logoutPress(N('b-logout2')); await sleep(1500) }
if ((await where()).login) { await G.signInWar(s, 'us'); const rb = await recs5(); row(N('G1-27b after signing back in: is "Pending words" on the pending bid?'), 'RECORD', { recs: rb, savedOnPending: rb.some(r => /02-23/.test(r) && /Pending words/.test(r)) }) }
/* ---- G1-28: S signs out with the note up and a window open; then R signs in ---- */
{
  if (!(await where()).login) await G.signOut(s)
  await G.signInWar(s, 'ad')
  /* S's own change first, so S has an Undo list */
  await G.openDay(s, 23, N('g28-S-open')); await G.bid(s, 'OL', N('g28-S-place'), 1200); await G.closeWin(s)
  const uS = await G.undoTitle(s)
  await G.openDay(s, 5, N('g28-S-note'))
  const sw = await G.snap(s); await shot(s, N('G1-28-S-window-with-note'), T('bid-picker'))
  await logoutPress(N('g28-S-logout'))
  const q = await question()
  if (q) await pressQ('^Discard', N('g28-S-discard')); await sleep(1200); if (!(await where()).login) await logoutPress(N('g28-S-logout2'))
  await sleep(1500)
  const out = await where()
  await G.signInWar(s, 'us')
  const uR = await G.undoTitle(s); const wR = await where()
  await shot(s, N('G1-28-R-after-signin'))
  row(N('G1-28 R signs in after S: R\'s Undo list empty (D148), the note gone'), uR && uR.disabled && !wR.picker ? 'PASS' : 'FAIL', { undoOfS: uS, noteInSWindow: sw && sw.note, loggedOut: out.login, questionOnSignOut: q, undoOfR: uR, windowStillUp: wR.picker })
  row(N('G1-28 armed Approve all / outline carried to R (RECORD, SOURCE NOT FOUND D166)'), 'NOT WALKED', { why: 'Approve all is not offered to a member; the outline was not made in this run' })
}
await G.finish()
