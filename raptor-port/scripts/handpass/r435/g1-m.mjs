// g1-m v1 (walker G1) — G1-22 (the note's words in cases the drawing does not show) and G1-37 (Logout pressed twice); one size per run
import * as G from './g1-lib.mjs'
const { sleep, say, press, shot, check, row, T } = G
console.log('g1-m v1'); const J = JSON.stringify
const sz = (process.argv.find(a => a.startsWith('--size=')) || '--size=d').slice(7)
G.lot(`m-${sz}`, 'g1-m v1')
const N = x => `${sz}-${x}`
const s = await G.mk(sz)
const where = () => s.page.evaluate(() => ({ login: !!(document.getElementById('luser') && document.getElementById('luser').getBoundingClientRect().width > 1), picker: !!document.querySelector('[data-testid="bid-picker"]'), box: (document.querySelector('[data-testid="bid-remarks"]') || {}).value ?? null, questions: [...document.querySelectorAll('button')].filter(b => b.getBoundingClientRect().width > 1 && /^(Discard|Keep editing)$/.test(b.textContent.trim())).map(b => b.textContent.trim()) }))
async function logoutPress(tag) {
  if (s.phone) { if (!(await G.shown(s, '#drawerLogout'))) await press(s, '#burger', null, 600); return press(s, '#drawerLogout', tag, 300) }
  return press(s, '#logout', tag, 300)
}
await G.signInWar(s, 'us')
await G.place(s, 10, { remark: 'Wedding', files: ['a1'], tag: N('w10') })
await G.place(s, 16, { remark: 'Dinner', tag: N('w16') })
await G.openDay(s, 18, N('w18-open')); await G.setRemarks(s, 'Wedding'); await G.blurRemarks(s); await G.pickRange(s, 18, 20, null); await G.bid(s, 'LL', N('w18'), 1300)
await G.swapTo(s, 'ad')
await G.refuse(s, 10, null); await G.refuse(s, 16, null)
{ await G.openDay(s, 19, null); if (await G.shown(s, T('decide-refuse'))) await press(s, T('decide-refuse'), null, 1000); await G.closeWin(s) }
/* ---------- G1-22 ---------- */
const readNote = async lab => { const w = await G.snap(s); await shot(s, N(`G1-22-${lab}`), T('bid-picker')); return w && { note: w.note, words: w.words, placed: w.placed } }
{
  /* S over R's 3-day refused run: a range reaching 2 of the 3 days */
  await G.openDay(s, 18, N('g22-open')); const asOpened = await readNote('18-all')
  await press(s, T('span-range'), null, 700); await press(s, T(`span-day-${G.iso(18)}`), null, 300); await press(s, T(`span-day-${G.iso(19)}`), null, 700)
  const two = await readNote('range-2of3')
  row(N('G1-22 S: window on a 3-day refused run; then a range reaching 2 of its 3 days'), 'RECORD', { opened: asOpened, rangeTwoOfThree: two }); await G.closeWin(s); await G.settle(s)
  /* two refused days not next to each other, two bids with remarks */
  await G.openDay(s, 10, N('g22b-open')); await press(s, T('span-range'), null, 700); await press(s, T(`span-day-${G.iso(10)}`), null, 300); await press(s, T(`span-day-${G.iso(16)}`), null, 700)
  const gap = await readNote('range-10-16')
  row(N('G1-22 S: a range over two refused days with a gap, each bid with a remark'), 'RECORD', { gap }); await G.closeWin(s); await G.settle(s)
  /* AM lit over a whole-day refused bid (admin) */
  await G.openDay(s, 10, N('g22c-open')); await G.portion(s, 'am', null); const am = await readNote('am-lit'); await G.portion(s, 'pm', null); const pm = await readNote('pm-lit')
  row(N('G1-22 S: AM lit then PM lit over a whole-day refused bid'), 'RECORD', { am, pm }); await G.closeWin(s); await G.settle(s)
  /* S on his own refused bid: Auto-approve off, place LL on Saber's own row, refuse it, reopen */
  const saber = await G.gridPid(s, 'Saber'); say('  Saber id', saber)
  await press(s, T('month-FEB'), null, 500)
  await G.tapCell(s, saber, G.iso(24), N('g22d-tap')); await sleep(400)
  const tick = await s.page.evaluate(() => { const e = document.querySelector('[data-testid="bid-approve-tick"]') || [...document.querySelectorAll('[role=switch]')].find(x => x.getBoundingClientRect().width > 1); return e ? { id: e.dataset.testid || null, on: e.getAttribute('aria-checked') ?? e.className } : null })
  say('  auto-approve switch', J(tick))
  if (tick && (tick.on === 'true' || /on/.test(String(tick.on)))) { await press(s, tick.id ? T(tick.id) : '[role=switch]', N('g22d-switch'), 500) }
  await G.bid(s, 'LL', N('g22d-place'), 1300); await G.closeWin(s)
  const own = (await G.recs(s, saber)).filter(r => r.date === G.iso(24)).map(r => `${r.code} ${r.state}`)
  say('  Saber own recs d24', J(own))
  await G.tapCell(s, saber, G.iso(24), N('g22d-reopen')); await sleep(400)
  if (await G.shown(s, T('decide-refuse'))) { await press(s, T('decide-refuse'), N('g22d-refuse'), 900); await G.closeWin(s); await G.tapCell(s, saber, G.iso(24), N('g22d-reopen2')); await sleep(400) }
  const ownNote = await readNote('own-refused')
  row(N('G1-22 S on his OWN refused bid: the note\'s words (RECORD)'), 'RECORD', { switch: tick, saberRecsAfterPlace: own, ownNote })
  await G.closeWin(s); await G.settle(s)
}
/* ---------- G1-37: Logout pressed twice ---------- */
{
  await G.swapTo(s, 'us')
  await G.openDay(s, 10, N('g37-open')); await G.setRemarks(s, 'typed for logout'); await G.attach(s, 'a2')
  await logoutPress(N('g37-logout1')); const w1 = await where(); await logoutPress(N('g37-logout2')); await sleep(900); const w2 = await where(); await shot(s, N('G1-37-after-two'))
  row(N('G1-37 Logout pressed twice with typed work in a war window: one question, the right one in front, no early reload'), 'RECORD', { afterFirst: w1, afterSecond: w2 })
  await s.page.evaluate(() => [...document.querySelectorAll('button')].find(b => /^Keep editing/.test(b.textContent.trim()))?.click()); await sleep(700)
  const w3 = await where(); await shot(s, N('G1-37-after-keep'))
  row(N('G1-37 Keep editing after the double press: window and draft still there'), w3.picker && w3.box === 'typed for logout' ? 'PASS' : 'FAIL', { w3 })
  row(N('G1-37 the Tracker\'s own question both ways'), 'NOT WALKED', { why: 'no typed Tracker work was set up in this run (the Tracker\'s forms were not probed); carried by signout tests named in the plan' })
}
await G.finish()
