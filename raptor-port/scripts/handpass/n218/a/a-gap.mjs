// a-gap v1 - walker A (chat 218): the press in the gap, another squadron's page, later and earlier midnights, the fresh
// form after the note. F-S7, F-S9, F-S4 / A-S03, F-S34 (Saber's half), F-S33, F-S35, F-S21, F-S20, F-S32.
// Saber's move 142 -> 150 PLANTED before sign-in (host's call 1), from Thu 16 Jul unless named.
//   node scripts/handpass/n218/a/a-gap.mjs        (ONLY=F-S7,F-S4-d,...)
import * as L from './a-lib.mjs'
const { say, J, scen } = L
say('a-gap v1')
const W = await L.world()
const RECEIPT = cs => new RegExp('^' + cs + ' added to the roster')

async function typedOn142(s, cs = 'Bandit', name = null) {
  await L.adminCat(s, 'Users')
  await L.openAdd(s, name)
  await L.fullForm(s, cs)
}
const addPress = async (s, name) => { if (s.phone) return L.tapShot(s, '#accAdd', name, 300); await L.hit(s, '#accAdd', 300) }

/* F-S7 - the press in the gap (clock paused at 00:00:00.300, before the app's own 00:00:01 wake) */
for (const d of ['d', 'p']) await scen('F-S7', d, { state: W }, async s => {
  const pics = []
  await typedOn142(s)
  pics.push(await L.shot(s, 'F-S7-before'))
  const pre = (await L.noteLog(s)).length
  await L.gapAt(s)
  const barGap = await L.barSq(s), formGap = await L.formNow(s)
  await addPress(s, 'F-S7-add')
  if (s.phone) pics.push('F-S7-add-press-p.png', 'F-S7-add-p.png')
  const nn = await L.noteNow(s), f1 = await L.formNow(s)
  pics.push(await L.shot(s, 'F-S7-afterpress'))
  if (nn.shown) pics.push(await L.shot(s, 'F-S7-note', nn.box))
  const atPress = L.saidAny((await L.noteLog(s)).slice(pre))
  await s.page.clock.resume(); await s.page.clock.runFor(2500); await s.page.waitForTimeout(800)
  const bar2 = await L.barSq(s), pg2 = await L.curPage(s)
  pics.push(await L.shot(s, 'F-S7-afterwake'))
  await s.page.waitForTimeout(5000)
  const log = (await L.noteLog(s)).slice(pre)
  const cnt = L.saidCount(log, L.N1())
  const wf = await L.whereFound(s, 'Bandit', ['150', '142'])
  const ok = nn.shown && nn.text === L.N1() && cnt === 1 && !f1.open && bar2 === '150' && wf['150'] === 0 && wf['142'] === 0
  return { ok, pics, saw: `in the gap: bar ${barGap}, form open ${formGap.open}, clock ${await L.clockNow(s)}; after Add: note ${J(nn)}, form ${J({ open: f1.open, opener: f1.opener })}; said at press ${J(atPress)}; after the wake: bar ${bar2}, page ${pg2}; whole log ${J(L.saidAny(log))} (N1 x${cnt}); Bandit on Users: ${J(wf)}` }
})

/* F-S9 - the gap, NOTHING typed, Add pressed */
await scen('F-S9', 'd', { state: W }, async s => {
  const pics = []
  await L.adminCat(s, 'Users'); await L.openAdd(s)
  const pre = (await L.noteLog(s)).length
  await L.gapAt(s)
  await addPress(s)
  const nn = await L.noteNow(s), f1 = await L.formNow(s)
  pics.push(await L.shot(s, 'F-S9-afterpress'))
  await s.page.clock.resume(); await s.page.clock.runFor(2500); await s.page.waitForTimeout(800)
  const log = L.saidAny((await L.noteLog(s)).slice(pre))
  const wf = await L.whereFound(s, '', ['150'])
  const silentNoop = !nn.shown && f1.open
  const csNeeded = /callsign/i.test(nn.text)
  return { ok: silentNoop || csNeeded ? false : null, pics, saw: `after Add in the gap: note ${J(nn)}; form ${J({ open: f1.open, cs: f1.cs })}; log over the wake ${J(log)}; bar now ${await L.barSq(s)} (brief §3.4 reads N2 "${L.N2()}")` }
})

/* F-S4 / A-S03 - Saber working 149 by a pick when his home moves; then the fresh form adds to 149 (lesson 16) */
for (const [id, d] of [['F-S4', 'd'], ['A-S03', 'p']]) await scen(id, d, { state: W }, async s => {
  const pics = []
  await L.pick(s, '149')
  const b0 = await L.barSq(s)
  await typedOn142(s, 'Bandit', s.phone ? `${id}-open` : null)
  pics.push(await L.shot(s, `${id}-before`))
  const pre = (await L.noteLog(s)).length
  await L.midT(s)
  const nn = await L.noteNow(s), f1 = await L.formNow(s), bar = await L.barSq(s)
  pics.push(await L.shot(s, `${id}-after`)); if (nn.shown) pics.push(await L.shot(s, `${id}-note`, nn.box))
  await s.page.waitForTimeout(6000)
  const log = (await L.noteLog(s)).slice(pre), want = L.N1('150', 'Bandit', '149'), cnt = L.saidCount(log, want)
  // lesson 16: open afresh on 149, type the same, Add
  await L.adminCat(s, 'Users')
  const f2 = await L.openAdd(s)
  await L.fullForm(s, 'Bandit')
  await addPress(s, `${id}-readd`)
  const rc = await L.noteNow(s)
  pics.push(await L.shot(s, `${id}-readd-receipt`))
  await s.page.waitForTimeout(5000)
  const wf = await L.whereFound(s, 'Bandit', ['149', '142', '150'])
  const ok = b0 === '149' && nn.shown && nn.text === want && cnt === 1 && !f1.open && bar === '149' && RECEIPT('Bandit').test(rc.text) && wf['149'] === 1 && wf['142'] === 0 && wf['150'] === 0
  return { ok, pics, saw: `before: bar ${b0}; first frame: note ${J(nn)}, form open ${f1.open}, opener ${f1.opener}, bar ${bar}; log ${J(L.saidAny(log))}; reopened form ${J({ cs: f2.cs, seat: f2.seat, postIn: f2.postIn })}; receipt "${rc.text}"; Bandit on Users ${J(wf)}` }
})

/* F-S34 (Saber's half) - the form on 150's page by a pick, his move TO 150: record the sentence for his look */
await scen('F-S34-saber', 'd', { state: W }, async s => {
  const pics = []
  await L.pick(s, '150')
  const b0 = await L.barSq(s)
  await typedOn142(s)
  pics.push(await L.shot(s, 'F-S34-saber-before'))
  const pre = (await L.noteLog(s)).length
  await L.midT(s)
  const nn = await L.noteNow(s), f1 = await L.formNow(s)
  pics.push(await L.shot(s, 'F-S34-saber-after')); if (nn.shown) pics.push(await L.shot(s, 'F-S34-saber-note', nn.box))
  await s.page.waitForTimeout(6000)
  const log = L.saidAny((await L.noteLog(s)).slice(pre))
  const wf = await L.whereFound(s, 'Bandit', ['150', '142'])
  return { ok: null, pics, saw: `before: bar ${b0} (picked 150); first frame: note ${J(nn)}; form open ${f1.open}, opener ${f1.opener}; bar ${await L.barSq(s)}; log ${J(log)}; Bandit ${J(wf)}` }
})

/* F-S33 - the move from Fri 17 Jul: two midnights */
await scen('F-S33', 'd', { state: W, move: { pid: 'stiff', to: '150', day: '2026-07-17' } }, async s => {
  const pics = []
  await typedOn142(s)
  const pre = (await L.noteLog(s)).length
  await L.midT(s)
  const nn1 = await L.noteNow(s), f1 = await L.formNow(s), bar1 = await L.barSq(s)
  pics.push(await L.shot(s, 'F-S33-mid1'))
  await s.page.waitForTimeout(5000)
  const log1 = L.saidAny((await L.noteLog(s)).slice(pre))
  const now = await s.page.evaluate(() => Date.now())
  await s.page.clock.fastForward(L.T('2026-07-16T23:59:57').getTime() - now)
  await s.page.clock.runFor(4500); await s.page.waitForTimeout(250)
  const nn2 = await L.noteNow(s), f2 = await L.formNow(s), bar2 = await L.barSq(s)
  pics.push(await L.shot(s, 'F-S33-mid2')); if (nn2.shown) pics.push(await L.shot(s, 'F-S33-note', nn2.box))
  await s.page.waitForTimeout(6000)
  const log = (await L.noteLog(s)).slice(pre)
  const cnt = L.saidCount(log, L.N1())
  const ok = f1.open && f1.cs === 'Bandit' && /Thu 16 Jul 26/.test(f1.postIn) && log1.length === 0 && bar1 === '142' && nn2.text === L.N1() && cnt === 1 && !f2.open && bar2 === '150'
  return { ok, pics, saw: `midnight 15->16: form ${J(f1)}, bar ${bar1}, said ${J(log1)}; midnight 16->17 (${await L.clockNow(s)}): note ${J(nn2)}, form open ${f2.open}, bar ${bar2}; whole log ${J(L.saidAny(log))}` }
})

/* F-S35 - Add pressed at 23:59:58 (succeeds on 142), the wake 2 s later */
await scen('F-S35', 'd', { state: W }, async s => {
  const pics = []
  await typedOn142(s)
  const pre = (await L.noteLog(s)).length
  const now = await s.page.evaluate(() => Date.now())
  await s.page.clock.fastForward(L.T('2026-07-15T23:59:58').getTime() - now)
  const tPress = await L.clockNow(s)
  await addPress(s)
  const rc = await L.noteNow(s), f0 = await L.formNow(s)
  pics.push(await L.shot(s, 'F-S35-receipt'))
  await s.page.clock.runFor(3500); await s.page.waitForTimeout(400)
  const f1 = await L.formNow(s), bar = await L.barSq(s)
  pics.push(await L.shot(s, 'F-S35-afterwake'))
  await s.page.waitForTimeout(5000)
  const log = (await L.noteLog(s)).slice(pre)
  const wf = await L.whereFound(s, 'Bandit', ['142', '150'])
  // his post-in: the Bandit row on 142, opened
  let rowTxt = null
  if (await L.barSq(s) !== '142') await L.pick(s, '142')
  await L.adminCat(s, 'Users')
  const r = s.page.locator('#page-admin .acc-row[data-person]').filter({ has: s.page.locator('.acc-name', { hasText: /^Bandit/ }) }).first()
  if (await r.count()) { await r.locator('.acc-tap').first().click().catch(() => {}); await s.page.waitForTimeout(700); rowTxt = (await r.innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 300); pics.push(await L.shot(s, 'F-S35-row')) }
  const ok = RECEIPT('Bandit').test(rc.text) && L.saidCount(log, L.N1()) === 0 && !f1.open && bar === '150' && wf['142'] === 1 && wf['150'] === 0
  return { ok, pics, saw: `press at ${tPress}: note "${rc.text}", form after ${J({ open: f0.open, cs: f0.cs })}; after the wake: form open ${f1.open}, bar ${bar}; log ${J(L.saidAny(log))}; Bandit ${J(wf)}; his row opened: ${rowTxt}` }
})

/* F-S21 - a successful add at 23:50, then (a) the emptied form left, (b) Cobra typed in it */
for (const v of ['a', 'b']) await scen(`F-S21${v}`, 'd', { state: W }, async s => {
  const pics = []
  await typedOn142(s)
  const now = await s.page.evaluate(() => Date.now())
  await s.page.clock.fastForward(L.T('2026-07-15T23:50:00').getTime() - now)
  await addPress(s)
  const rc = await L.noteNow(s), f0 = await L.formNow(s)
  pics.push(await L.shot(s, `F-S21${v}-receipt`))
  await s.page.waitForTimeout(5000)
  /* a callsign nobody holds (the first run typed Fable's "Cobra" - a seeded 142 pilot - so its roster check counted him) */
  const C2 = process.env.CS2 || 'Cobra'
  if (v === 'b') { await L.typeCs(s, C2) }
  const fb = await L.formNow(s)
  const pre = (await L.noteLog(s)).length
  await L.midT(s)
  const nn = await L.noteNow(s), f1 = await L.formNow(s)
  pics.push(await L.shot(s, `F-S21${v}-after`)); if (nn.shown) pics.push(await L.shot(s, `F-S21${v}-note`, nn.box))
  await s.page.waitForTimeout(6000)
  const log = (await L.noteLog(s)).slice(pre)
  const wf = await L.whereFound(s, 'Bandit', ['142', '150'])
  const wc = v === 'b' ? await L.whereFound(s, C2, ['142', '150']) : null
  const expW = v === 'b' ? L.N1('150', C2) : null
  const said = L.saidAny(log)
  const ok = RECEIPT('Bandit').test(rc.text) && f0.open && !f0.cs && !f1.open && wf['142'] === 1 && wf['150'] === 0 && (v === 'a' ? said.length === 0 : (nn.text === expW && L.saidCount(log, expW) === 1 && said.length === 1 && wc['142'] === 0 && wc['150'] === 0))
  return { ok, pics, saw: `receipt "${rc.text}", form after add ${J({ open: f0.open, cs: f0.cs, postIn: f0.postIn })}; form at midnight ${J({ cs: fb.cs })}; first frame: note ${J(nn)}, form open ${f1.open}; log ${J(said)}; Bandit ${J(wf)}${wc ? '; Cobra ' + J(wc) : ''}` }
})

/* F-S20 - after the note, "+ Add a person" on 150's page opens EMPTY; Bandit added there is 150's */
for (const d of ['d', 'p']) await scen('F-S20', d, { state: W }, async s => {
  const pics = []
  await typedOn142(s)
  await L.midT(s)
  const nn = await L.noteNow(s)
  await s.page.waitForTimeout(5000)
  const f = await L.openAdd(s, s.phone ? 'F-S20-open' : null)
  pics.push(await L.shot(s, 'F-S20-fresh'))
  await L.fullForm(s, 'Bandit')
  await addPress(s, 'F-S20-add')
  const rc = await L.noteNow(s)
  pics.push(await L.shot(s, 'F-S20-receipt'))
  await s.page.waitForTimeout(5000)
  const wf = await L.whereFound(s, 'Bandit', ['150', '142'])
  const ok = nn.text === L.N1() && f.cs === '' && f.ini === '' && f.seat === '' && f.signin === '' && /Thu 16 Jul 26/.test(f.postIn) && RECEIPT('Bandit').test(rc.text) && wf['150'] === 1 && wf['142'] === 0
  return { ok, pics, saw: `note ${J(nn.text)}; fresh form on ${await L.barSq(s)}: ${J(f)}; receipt "${rc.text}"; Bandit ${J(wf)}` }
})

/* F-S32 - midnight ASLEEP: system time to 00:20 with no timer, then the page shown again; then a reload */
for (const d of ['d', 'p']) await scen('F-S32', d, { state: W }, async s => {
  const pics = []
  await typedOn142(s)
  const pre = (await L.noteLog(s)).length
  await s.page.clock.setSystemTime(L.T('2026-07-16T00:20:00'))
  await s.page.evaluate(() => { window.dispatchEvent(new Event('pageshow')); document.dispatchEvent(new Event('visibilitychange')); window.dispatchEvent(new Event('focus')) })
  await s.page.screenshot({ path: `${L.OUT}/F-S32-firstframe-${s.P}.png` }); pics.push(`F-S32-firstframe-${s.P}.png`)
  await s.page.waitForTimeout(300)
  const nn = await L.noteNow(s), f1 = await L.formNow(s), bar = await L.barSq(s)
  pics.push(await L.shot(s, 'F-S32-after')); if (nn.shown) pics.push(await L.shot(s, 'F-S32-note', nn.box))
  await L.focusNow(s); await s.page.waitForTimeout(6000)
  const log = (await L.noteLog(s)).slice(pre)
  const cnt = L.saidCount(log, L.N1())
  await s.page.reload(); await s.page.waitForTimeout(1500)
  if (await s.page.locator('#luser:visible').count()) await L.signIn(s, 'ad', 'a')
  await L.adminCat(s, 'Users')
  await s.page.waitForTimeout(1500)
  const nr = await L.noteNow(s), fr = await L.formNow(s), barR = await L.barSq(s)
  pics.push(await L.shot(s, 'F-S32-reloaded'))
  const ok = nn.text === L.N1() && cnt === 1 && !f1.open && bar === '150' && !nr.shown && !fr.open && barR === '150'
  return { ok, pics, saw: `after the show at ${await L.clockNow(s)}: note ${J(nn)}, form open ${f1.open}, bar ${bar}; log ${J(L.saidAny(log))}; after a reload and sign-in: note ${J(nr.text)}, form open ${fr.open}, bar ${barR}` }
})

L.dumpRows('rows-gap.json')
await L.closeAll()
