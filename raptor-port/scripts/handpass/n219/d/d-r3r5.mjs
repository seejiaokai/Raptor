// d-r3r5 v1 - re-walker D (chat 219): R3 / R3b / R3c (D2961 - Hunter's move makes him a member of the squadron the form
// is on) and R5a / R5b / R5c (the first walk's passes the fixes ran through). The moves PLANTED before the first load
// (host's call 1); everything else pressed. The clock RUNS across midnight (from 23:59:52) in R3 and R5a/b.
//   node scripts/handpass/n219/d/d-r3r5.mjs      (ONLY=R3,R3b,R3c,R5a,R5b,R5c)
import * as L from './d-lib.mjs'
const { say, J, scen } = L
say('d-r3r5 v1')
const W = await L.world()
const HUNTER = ['ad2', 'a2']

/* the clock left RUNNING across midnight: from 23:59:52, the note pictured the moment it is drawn */
async function crossRun(s, id) {
  const pre = (await L.noteLog(s)).length
  await L.ffTo(s, '2026-07-15T23:59:52')
  const t0 = Date.now(); let first = null, pics = []
  while (Date.now() - t0 < 20000) {
    const n = await L.noteNow(s)
    if (n.shown && n.text) { first = n; pics.push(await L.shot(s, `${id}-first`)); break }
    if (await s.page.evaluate(x => Date.now() >= x, L.T('2026-07-16T00:00:05').getTime())) break
    await L.sleep(40)
  }
  const atFirst = first ? await L.clockNow(s) : null
  if (first) { await L.sleep(300); const n2 = await L.noteNow(s); if (n2.shown) { pics.push(await L.shot(s, `${id}-note`, n2.box)); first.settled = n2 } }
  await L.waitClock(s, '2026-07-16T00:00:03', 20000)
  await s.page.waitForTimeout(7000)
  const log = (await L.noteLog(s)).slice(pre)
  return { first, atFirst, said: L.saidTexts(log), saidAt: L.saidAny(log), pics }
}
const landing = async s => ({ bar: await L.barSq(s), badge: await L.badge(s), page: await L.curPage(s), tabs: await L.navTabs(s), form: await L.formNow(s) })
/* Bandit nowhere: the saved data, then Saber signed in searches Users and Quals of each squadron */
async function nowhere(s, cs, nums) {
  const stored = await L.whereIs(s, cs)
  await L.signOut(s); await L.signIn(s, 'ad', 'a')
  const wf = await L.whereFound(s, cs, nums)
  return { stored, wf, none: stored.length === 0 && nums.every(n => wf[n].users === 0 && !wf[n].quals) }
}

/* ---- R3 family: Hunter (142's admin, Plan of 149) on 149's Users by a pick; his move 142 -> 149 from 16 Jul ---- */
for (const v of ['R3', 'R3b', 'R3c']) await scen(v, { state: W, user: HUNTER, move: { pid: 'prowler', to: 'u149' } }, async s => {
  const pics = []
  await L.pick(s, '149'); const b0 = await L.barSq(s)
  await L.adminCat(s, 'Users'); await L.openAdd(s)
  if (v === 'R3') await L.fullForm(s, 'Bandit')
  if (v === 'R3b') await L.setSeatCat(s, 'FCP', 'C')
  const f0 = await L.formNow(s)
  pics.push(await L.shot(s, `${v}-before`))
  const r = await crossRun(s, v); pics.push(...r.pics)
  const st = await landing(s)
  pics.push(await L.shot(s, `${v}-landed`))
  const nw = await nowhere(s, 'Bandit', ['149', '142'])
  const want = v === 'R3' ? L.MEM('149', 'Bandit') : v === 'R3b' ? L.MEM('149', null) : null
  const landedOk = /member/i.test(st.badge || '') && st.bar === '149' && !st.tabs.includes('admin') && st.page === 'viewsched' && !st.form.open
  const noteOk = want ? (r.first && r.first.settled && r.first.settled.text === want && r.first.settled.inside && +r.first.settled.op > 0.9 && r.said.length === 1 && r.said[0] === want) : r.said.length === 0
  const ok = v === 'R3c' && r.said.length ? null : (b0 === '149' && landedOk && noteOk && nw.none)
  return { ok, pics, saw: `bar before ${b0}; form ${J(f0)}; note first drawn at ${r.atFirst}: ${J(r.first)}; said across the wake+7s ${J(r.saidAt)}; landed ${J(st)}; Bandit (Saber's search) ${J(nw)}` }
})

/* ---- R5a: Saber's ordinary move away (142 -> 150), Bandit typed on 142's Users, the clock running ---- */
await scen('R5a', { state: W, move: { pid: 'stiff', to: '150' } }, async s => {
  const pics = []
  await L.adminCat(s, 'Users'); await L.openAdd(s); await L.fullForm(s, 'Bandit')
  pics.push(await L.shot(s, 'R5a-before'))
  const r = await crossRun(s, 'R5a'); pics.push(...r.pics)
  const st = await landing(s)
  pics.push(await L.shot(s, 'R5a-after'))
  const wf = await L.whereFound(s, 'Bandit', ['150', '142']); const stored = await L.whereIs(s, 'Bandit')
  const ok = r.first && r.first.settled?.text === L.N1() && r.first.settled.inside && r.said.length === 1 && !st.form.open && st.bar === '150' && stored.length === 0 && wf['150'].users === 0 && wf['142'].users === 0 && !wf['142'].quals && !wf['150'].quals
  return { ok, pics, saw: `note first drawn at ${r.atFirst}: ${J(r.first)}; said ${J(r.saidAt)}; after ${J(st)}; Bandit ${J(wf)} stored ${J(stored)}` }
})

/* ---- R5b: Hunter's move away (142 -> 150, loses Admin), Bandit typed on 142's Users ---- */
await scen('R5b', { state: W, user: HUNTER, move: { pid: 'prowler', to: '150' } }, async s => {
  const pics = []
  await L.adminCat(s, 'Users'); await L.openAdd(s); await L.fullForm(s, 'Bandit')
  pics.push(await L.shot(s, 'R5b-before'))
  const r = await crossRun(s, 'R5b'); pics.push(...r.pics)
  const st = await landing(s)
  pics.push(await L.shot(s, 'R5b-landed'))
  const nw = await nowhere(s, 'Bandit', ['150', '142'])
  const want = L.N1('150', 'Bandit', '142')
  const ok = r.first && r.first.settled?.text === want && r.first.settled.inside && r.said.length === 1 && /member/i.test(st.badge || '') && st.bar === '150' && st.page === 'viewsched' && !st.tabs.includes('admin') && nw.none
  return { ok, pics, saw: `note first drawn at ${r.atFirst}: ${J(r.first)}; said ${J(r.saidAt)}; landed ${J(st)}; Bandit ${J(nw)}` }
})

/* ---- R5c: the plain-user round of "+ Add a person" on 142 (no move): from Users and from Quals ---- */
await scen('R5c', { state: W, move: null }, async s => {
  const pics = [], steps = []
  const f = () => L.formNow(s)
  /* from Users */
  await L.adminCat(s, 'Users')
  let p = await L.pressShot(s, '#accAddOpen', 'R5c-u-open', 500); pics.push(...p.pics)
  let a = await f(); steps.push(`Users: open -> open ${a.open}, opener ${a.opener}, cs '${a.cs}', post in ${a.postInText}`)
  await L.typeCs(s, 'Bandit')
  p = await L.pressShot(s, '#accAddCancel', 'R5c-u-cancel', 500); pics.push(...p.pics)
  a = await f(); steps.push(`Cancel -> open ${a.open}, opener ${a.opener}`)
  p = await L.pressShot(s, '#accAddOpen', 'R5c-u-reopen', 500); pics.push(...p.pics)
  a = await f(); steps.push(`open again -> open ${a.open}, cs '${a.cs}' seat '${a.seat}' (empty after Cancel)`)
  await L.fullForm(s, 'Bandit')
  const pre = (await L.noteLog(s)).length
  p = await L.pressShot(s, '#accAdd', 'R5c-u-add', 500); pics.push(...p.pics)
  const rc = await L.noteNow(s); a = await f()
  steps.push(`Add -> said ${J(L.saidTexts((await L.noteLog(s)).slice(pre)))}, form open ${a.open} cs '${a.cs}'`)
  await L.vis(s, '#accAddCs').first().click(); await s.page.keyboard.press('Escape'); await s.page.waitForTimeout(500)
  a = await f(); const foc = await s.page.evaluate(() => document.activeElement?.id || document.activeElement?.tagName)
  pics.push(await L.shot(s, 'R5c-u-escape'))
  steps.push(`Escape -> open ${a.open}, opener ${a.opener}, keys on ${foc}`)
  const wf = await L.whereFound(s, 'Bandit', ['142'])
  pics.push(await L.shot(s, 'R5c-quals-bandit'))
  steps.push(`Bandit on 142: ${J(wf['142'])}`)
  /* from Quals' "+ Add person" */
  await L.go(s, 'quals'); await s.page.waitForTimeout(800)
  p = await L.pressShot(s, '#qAddToggle', 'R5c-q-open', 900); pics.push(...p.pics)
  let pg = await L.curPage(s); a = await f()
  const cb = await s.page.evaluate(() => { const e = document.querySelector('#accAddCs'); if (!e) return null; const r = e.getBoundingClientRect(); return { top: Math.round(r.top), inView: r.top >= 0 && r.bottom <= innerHeight, focus: document.activeElement?.id } })
  steps.push(`Quals + Add person -> page ${pg}, open ${a.open}, callsign box ${J(cb)}`)
  await L.typeCs(s, 'Cobra2')
  p = await L.pressShot(s, '#accAddCancel', 'R5c-q-cancel', 500); pics.push(...p.pics)
  a = await f(); steps.push(`Cancel -> open ${a.open}, opener ${a.opener}`)
  await L.go(s, 'quals'); await s.page.waitForTimeout(800)
  p = await L.pressShot(s, '#qAddToggle', 'R5c-q-open2', 900); pics.push(...p.pics)
  a = await f(); steps.push(`Quals + Add person again -> open ${a.open}, cs '${a.cs}'`)
  await s.page.keyboard.press('Escape'); await s.page.waitForTimeout(500)
  a = await f(); pics.push(await L.shot(s, 'R5c-q-escape'))
  steps.push(`Escape -> open ${a.open}, opener ${a.opener}`)
  const ok = L.RECEIPT('Bandit').test(rc.text) && wf['142'].users === 1 && wf['142'].quals
  return { ok, pics, saw: steps.join(' | ') }
})
await L.closeAll()
