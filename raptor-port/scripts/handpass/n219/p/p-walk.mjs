// p-walk v1 - re-walker P (chat 219, 29 Nov 26): R1-R5 of the re-walk brief on the PHONE (WebKit, touch, 390x844, the
// iPhone's user agent), each scenario in a fresh browser world from the shared start (p-lib world()), real storage,
// Singapore time, the page clock left RUNNING except where a scenario pauses it in the gap (Playwright pauseAt).
// THE MOVE ONLY IS PLANTED (host's call 1) before the first load; every other step is a tap.
//   node scripts/handpass/n219/p/p-walk.mjs        (ONLY=R1a,R3 ...)
import * as L from './p-lib.mjs'
const { say, J, scen, tap, shot, noteNow, noteLog, said, saidAt, count, formNow, N1, NM, NDAY, ROWN } = L
say('p-walk v1')
const W = await L.world()
const SABER = { pid: 'stiff', to: '150' }
const RECEIPT = cs => new RegExp('^' + cs + ' added')
const parts = t => String(t || '').split(' · ')

/* watch the note across a stretch of running clock: the first frame of a new note is pictured at once */
async function watchNote(s, name, untilIso, maxMs = 30000) {
  const base = (await noteLog(s)).length
  let first = null
  const t0 = Date.now()
  while (Date.now() - t0 < maxMs) {
    const log = (await noteLog(s)).slice(base)
    if (!first && said(log).length) {
      first = await noteNow(s)
      await shot(s, name + '-first')
      if (first.shown) await shot(s, name + '-first-note', first.box)
    }
    if (await s.page.evaluate(x => Date.now() >= x, L.T(untilIso).getTime())) break
    await L.sleep(40)
  }
  return first
}
/* midnight with the clock RUNNING in real time: jump to `from`, watch to 00:00:03, then `tail` ms more */
async function across(s, name, { from = '2026-07-15T23:59:57', tail = 7000 } = {}) {
  const pre = (await noteLog(s)).length
  await L.jumpTo(s, from)
  const first = await watchNote(s, name, '2026-07-16T00:00:03', 60000)
  const at3 = await noteNow(s), f = await formNow(s)
  await shot(s, name + '-0003')
  if (at3.shown) await shot(s, name + '-0003-note', at3.box)
  await L.sleep(tail)
  const log = (await noteLog(s)).slice(pre)
  return { first, at3, f, log, said: said(log), saidAt: saidAt(log) }
}
const held = log => { const w = log.filter(e => (e.why === 'words' || e.why === 'made') && e.text); const g = w.length && log.find(e => e.why === 'style' && e.op === '0' && e.at > w[0].at); return w.length && g ? Date.parse(g.at) - Date.parse(w[0].at) : null }
async function receiptAfter(s, name) {
  const pre = (await noteLog(s)).length
  await tap(s, '#accAdd', name, 500)
  const n = await noteNow(s)
  if (n.shown) await shot(s, name + '-note', n.box)
  return { n, f: await formNow(s), said: said((await noteLog(s)).slice(pre)) }
}
/* his row on Users opened, its words (where the Post in day is read) */
async function rowWords(s, cs) {
  await L.adminCat(s, 'Users')
  const r = s.page.locator('#page-admin .acc-row[data-person]').filter({ has: s.page.locator('.acc-name', { hasText: new RegExp('^' + cs) }) }).first()
  if (!(await r.count())) return null
  await tap(s, r.locator('.acc-tap').first(), 'row-' + cs, 700)
  const t = L.nrm(await r.innerText().catch(() => ''))
  const ed = L.nrm(await s.page.evaluate(() => { const e = document.querySelector('#accEdSave')?.closest('[data-person], .acc-ed, .acc-row'); return e ? e.innerText : '' }))
  const vals = await s.page.evaluate(() => [...document.querySelectorAll('#page-admin input, #page-admin select, #page-admin button.datebox, #page-admin [data-value]')].filter(e => e.getBoundingClientRect().height > 0).map(e => (e.id || e.className || e.tagName) + '=' + (e.getAttribute('data-value') || e.value || '').slice(0, 30)).slice(0, 40))
  await shot(s, 'row-' + cs + '-open')
  return { row: t.slice(0, 300), editor: ed.slice(0, 400), vals }
}

/* ---------------- R1 - F-S19 again: three pieces open, the clock in the gap, one press ---------------- */
async function openRanger(s) {
  await tap(s, s.page.locator('[data-person="bane"] .acc-tap').first(), 'ranger-row', 600)
  await s.page.waitForSelector('#accEdSave', { timeout: 8000 })
  const sel = await s.page.evaluate(() => { const ed = document.querySelector('#accEdSave')?.closest('.acc-row, .acc-ed, [data-person]') || document.querySelector('#accEdSave')?.parentElement?.parentElement; return [...(ed?.querySelectorAll('select') || [])].map(x => ({ id: x.id, val: x.value, opts: [...x.options].map(o => o.value) })) })
  const role = sel.find(x => x.opts.some(v => /admin/i.test(v)))
  if (!role) throw new Error('no role box in Ranger\'s row: ' + J(sel))
  const to = role.opts.find(v => v !== role.val && /admin/i.test(v)) || role.opts.find(v => v !== role.val)
  await tap(s, '#' + role.id, 'ranger-role', 250)
  await s.page.selectOption('#' + role.id, to); await s.page.waitForTimeout(250)
  return { role: role.id, from: role.val, to }
}
async function openGive(s, cs) {
  await tap(s, s.page.locator('.acc-row.req').filter({ hasText: cs }).locator('[data-approve]').first(), 'give-' + cs, 600)
  await s.page.waitForSelector('#apvGo', { timeout: 8000 })
  const c = await s.page.evaluate(() => { const x = document.querySelector('#apvCat'); return x ? { val: x.value, opts: [...x.options].map(o => o.value).filter(Boolean) } : null })
  if (!c) throw new Error('no CAT box in Give access')
  const to = c.opts.find(v => v !== c.val)
  await tap(s, '#apvCat', 'give-cat', 250)
  await s.page.selectOption('#apvCat', to); await s.page.waitForTimeout(250)
  return { from: c.val, to }
}
const pieces = s => s.page.evaluate(() => ({ row: !!document.querySelector('#accEdSave'), give: !!document.querySelector('#apvGo'), add: !!(document.querySelector('#accAddBlock')?.getBoundingClientRect().height > 0) }))
const state142 = async s => {
  if (await L.barSq(s) !== '142') await L.pick(s, '142')
  await L.adminCat(s, 'Users')
  const st = await s.page.evaluate(() => ({
    ranger: document.querySelector('[data-person="bane"]')?.innerText.replace(/\s+/g, ' ').slice(0, 120),
    waiting: [...document.querySelectorAll('.acc-row.req')].map(e => e.innerText.replace(/\s+/g, ' ').slice(0, 50)),
  }))
  await shot(s, 'u142-after')
  st.bandit = (await L.findUsers(s, 'Bandit')).filter(r => /^Bandit/.test(r || '')).length
  st.newface = (await L.findUsers(s, 'Newface')).filter(r => /^Newface/.test(r || '')).length
  st.twofer = (await L.findUsers(s, 'Twofer')).filter(r => /^Twofer/.test(r || '')).length
  return st
}
const R1 = { a: 'give', b: 'rowSave', c: 'refuse' }
for (const [v, press] of Object.entries(R1)) await scen(`R1${v}`, { state: W, move: SABER }, async s => {
  await L.adminCat(s, 'Users')
  const r = await openRanger(s)
  const g = await openGive(s, 'Newface')
  await L.openAdd(s)
  await L.fullForm(s, 'Bandit')
  const pc = await pieces(s)
  if (!pc.row || !pc.give || !pc.add) throw new Error('not all three pieces open: ' + J(pc))
  await shot(s, 'before')
  const pre = (await noteLog(s)).length
  await L.gapAt(s)
  const barGap = await L.barSq(s)
  const target = press === 'give' ? s.page.locator('#apvGo').first() : press === 'rowSave' ? s.page.locator('#accEdSave').first() : s.page.locator('.acc-row.req').filter({ hasText: 'Twofer' }).locator('[data-decline]').first()
  await tap(s, target, 'press-' + press, 400)
  const nn = await noteNow(s), pcAfter = await pieces(s), barPress = await L.barSq(s)
  if (nn.shown) await shot(s, 'press-note', nn.box)
  const atPress = said((await noteLog(s)).slice(pre))
  await s.page.clock.resume()
  const t0 = Date.now(); while (Date.now() - t0 < 10000) { if (await s.page.evaluate(x => Date.now() >= x, L.T('2026-07-16T00:00:01.600').getTime())) break; await L.sleep(50) }
  const nWake = await noteNow(s)
  await shot(s, 'afterwake'); if (nWake.shown) await shot(s, 'afterwake-note', nWake.box)
  await L.sleep(16000)
  const log = (await noteLog(s)).slice(pre)
  const all = said(log)
  const barNow = await L.barSq(s), pg = await L.curPage(s)
  const w150 = await L.whereFound(s, 'Bandit', ['150'])
  const nf150 = (await L.findUsers(s, 'Newface')).filter(x => /^Newface/.test(x || '')).length
  const q150 = await L.onQuals(s, 'Bandit')
  const st = await state142(s)
  const q142 = await L.onQuals(s, 'Bandit')
  const p = parts(nn.text)
  const each = p.every(x => p.filter(y => y === x).length === 1)
  const expMid = press === 'give' ? [ROWN('Ranger')] : press === 'rowSave' ? [ROWN('Newface')] : [ROWN('Ranger'), ROWN('Newface')]
  const shape = p.length === expMid.length + 2 && p[p.length - 1] === N1() && expMid.every((x, i) => p[i + 1] === x)
  const firstOk = press === 'give' ? /Newface/.test(p[0]) : press === 'rowSave' ? /Ranger|Saved/.test(p[0]) : /Twofer|newcomer|twofer|Refus/i.test(p[0])
  const ok = nn.shown && nn.inside && nn.op > 0.9 && shape && firstOk && each && all.length === 1 && nWake.text === nn.text && w150['150'] === 0 && st.bandit === 0 && q150 === 0 && q142 === 0 && nf150 === 0
  return { ok, saw: `set up: Ranger ${J(r)}, Give ${J(g)}, pieces ${J(pc)}; gap at ${barGap}; press ${press}: note ${J(nn)} (parts ${p.length}); pieces after ${J(pcAfter)}, bar ${barPress}; said at press ${J(atPress)}; just after the 00:00:01 wake: ${J(nWake.text)} op ${nWake.op}; whole log ${J(saidAt(log))} (writes ${all.length}); held ${held(log)} ms page clock; after: bar ${barNow}, page ${pg}; on 150: Bandit ${J(w150)}, Newface ${nf150}, Quals Bandit ${q150}; 142: ${J(st)}, Quals Bandit ${q142}` }
})

/* ---------------- R2 - D2960: the form on 150's page, his move to 150; the clock runs from 23:59:40 ---------------- */
for (const v of ['cs', 'full']) await scen(`R2-${v}`, { state: W, move: SABER }, async s => {
  await L.pick(s, '150')
  await L.adminCat(s, 'Users')
  await L.openAdd(s)
  if (v === 'full') await L.fullForm(s, 'Bandit'); else await L.typeIn(s, '#accAddCs', 'Bandit', 'cs')
  const f0 = await formNow(s)
  await shot(s, 'before')
  const r = await across(s, 'mid', { from: '2026-07-15T23:59:40', tail: 6000 })
  const f1 = await formNow(s), bar = await L.barSq(s)
  await shot(s, 'after-wake')
  const rc = await receiptAfter(s, 'add')
  await L.sleep(4500)
  const w = await L.whereFound(s, 'Bandit', ['150', '142'])
  if (await L.barSq(s) !== '150') await L.pick(s, '150')
  const rw = await rowWords(s, 'Bandit')
  const q150 = await L.onQuals(s, 'Bandit')
  await L.pick(s, '142'); const q142 = await L.onQuals(s, 'Bandit')
  const same = ['cs', 'ini', 'seat', 'cat', 'signin'].every(k => f0[k] === f1[k])
  const ok = r.said.length === 0 && !r.first && f1.open && same && bar === '150' && RECEIPT('Bandit').test(rc.n.text) && w['150'] === 1 && w['142'] === 0 && q150 === 1 && q142 === 0
  return { ok, saw: `typed ${J(f0)}; across midnight (from 23:59:40, running): said ${J(r.saidAt)}; form after ${J(f1)}, bar ${bar}; Add: note ${J(rc.n)}, form after add ${J(rc.f)}; Bandit on Users ${J(w)}; Quals 150 ${q150}, 142 ${q142}; his row ${J(rw)}` }
})
/* R2b - the same, Add pressed in the gap: RECORD what is said and what the second press does */
await scen('R2b', { state: W, move: SABER }, async s => {
  await L.pick(s, '150')
  await L.adminCat(s, 'Users')
  await L.openAdd(s); await L.fullForm(s, 'Bandit')
  const f0 = await formNow(s)
  await shot(s, 'before')
  const pre = (await noteLog(s)).length
  await L.gapAt(s, '2026-07-16T00:00:00.300', '2026-07-15T23:59:50')
  const first = await receiptAfter(s, 'add1')
  await s.page.clock.resume()
  const t0 = Date.now(); while (Date.now() - t0 < 10000) { if (await s.page.evaluate(x => Date.now() >= x, L.T('2026-07-16T00:00:02').getTime())) break; await L.sleep(50) }
  const nWake = await noteNow(s), fWake = await formNow(s), barWake = await L.barSq(s)
  await shot(s, 'afterwake')
  await L.sleep(6000)
  const mid = said((await noteLog(s)).slice(pre))
  const second = await receiptAfter(s, 'add2')
  await L.sleep(4500)
  const w = await L.whereFound(s, 'Bandit', ['150', '142'])
  if (await L.barSq(s) !== '150') await L.pick(s, '150')
  const rw = await rowWords(s, 'Bandit')
  return { ok: null, saw: `typed ${J(f0)}; press 1 in the gap: note ${J(first.n)}, form ${J(first.f)}; just after the wake: note ${J(nWake.text)}, form ${J(fWake)}, bar ${barWake}; said up to press 2 ${J(mid)}; press 2: note ${J(second.n)}, form ${J(second.f)}; Bandit on Users ${J(w)}; his row ${J(rw)}` }
})

/* ---------------- R3 - D2961: Hunter on 149's Users (his Plan), his move 142 -> 149 makes him a member there ---------------- */
const HUNT149 = { pid: 'prowler', to: '149' }
const R3 = { R3: 'cs', R3b: 'seatcat', R3c: 'none' }
for (const [id, fill] of Object.entries(R3)) await scen(id, { state: W, move: HUNT149, user: ['ad2', 'a2'] }, async s => {
  await L.pick(s, '149')
  await L.adminCat(s, 'Users')
  await L.openAdd(s)
  if (fill === 'cs') await L.typeIn(s, '#accAddCs', 'Bandit', 'cs')
  if (fill === 'seatcat') { await L.selectIn(s, '#accAddSeat', 'WSO', 'seat'); await L.selectIn(s, '#accAddCat', 'B', 'cat') }
  const f0 = await formNow(s)
  await shot(s, 'before')
  const r = await across(s, 'mid', { tail: 7000 })
  const st = { bar: await L.barSq(s), badge: await L.badge(s), page: await L.curPage(s), tabs: await L.navTabs(s), form: await formNow(s) }
  await shot(s, 'landed')
  const exp = fill === 'cs' ? NM('149', 'Bandit') : fill === 'seatcat' ? NM('149', null) : null
  const q = await L.onQuals(s, 'Bandit')
  const stored = await s.page.evaluate(() => Object.keys(localStorage).filter(k => /people|person|account/i.test(k) && (localStorage.getItem(k) || '').includes('"Bandit"')).length)
  const landed = /member/i.test(st.badge || '') && st.bar === '149' && st.page === 'viewsched' && !st.tabs.includes('admin') && !st.form.open
  const noteOk = exp ? (r.first && r.first.shown && r.first.text === exp && r.first.inside && r.first.op > 0.9 && r.said.length === 1 && count(r.log, exp) === 1) : r.said.length === 0
  return { ok: landed && noteOk && q === 0 && stored === 0 ? true : (exp ? false : (landed && q === 0 ? null : false)), saw: `typed ${J(f0)}; across midnight: first frame ${J(r.first)}; at 00:00:03 ${J(r.at3)}; said ${J(r.saidAt)}; held ${held(r.log)} ms; landed ${J(st)}; Quals 149 Bandit ${q}; saved person records naming Bandit ${stored} (want ${J(exp)})` }
})

/* ---------------- R4 - D2962: no move, the press in the gap after an ordinary midnight ---------------- */
const R4 = { R4: 'full', R4b: 'seat', R4c: 'pick17' }
for (const [id, fill] of Object.entries(R4)) await scen(id, { state: W }, async s => {
  await L.adminCat(s, 'Users')
  await L.openAdd(s)
  if (fill === 'full' || fill === 'pick17') await L.fullForm(s, 'Bandit')
  if (fill === 'seat') { await L.selectIn(s, '#accAddSeat', 'Pilot', 'seat'); await L.selectIn(s, '#accAddCat', 'C', 'cat') }
  if (fill === 'pick17') await L.pickDay(s, '2026-07-17')
  const f0 = await formNow(s)
  await shot(s, 'before')
  const pre = (await noteLog(s)).length
  await L.gapAt(s, '2026-07-16T00:00:00.300', '2026-07-15T23:59:50')
  const p1 = await receiptAfter(s, 'add1')
  const sameTyped = ['cs', 'ini', 'seat', 'cat', 'signin'].every(k => f0[k] === p1.f[k])
  await s.page.clock.resume()
  const t0 = Date.now(); while (Date.now() - t0 < 10000) { if (await s.page.evaluate(x => Date.now() >= x, L.T('2026-07-16T00:00:02').getTime())) break; await L.sleep(50) }
  const nWake = await noteNow(s), fWake = await formNow(s)
  await shot(s, 'afterwake')
  await L.sleep(7000)
  const log1 = (await noteLog(s)).slice(pre)
  let p2 = null, again = null
  if (fill !== 'pick17') {
    p2 = await receiptAfter(s, 'add2')
    await L.sleep(1500)
    if (fill === 'seat') {
      /* lesson 16: after the refusal, tap away, tap the callsign box afresh, type, press Add */
      /* the form's own heading "ADD A PERSON" - words, nothing pressable */
      await tap(s, L.vis(s, '#page-admin').getByText(/^Add a person$/i).first(), 'tapaway', 300)
      say('    after tap-away, keys on:', await s.page.evaluate(() => document.activeElement?.id || document.activeElement?.tagName))
      await L.typeIn(s, '#accAddCs', 'Bandit', 'cs-afresh')
      again = await receiptAfter(s, 'add3')
    }
    await L.sleep(4500)
  } else await L.sleep(2000)
  const w = await L.whereFound(s, 'Bandit', ['142'])
  const rw = await rowWords(s, 'Bandit')
  const q = await L.onQuals(s, 'Bandit')
  const base = `typed ${J(f0)}; press 1 in the gap (${fill}): note ${J(p1.n)}, said ${J(p1.said)}, form ${J(p1.f)}; just after the wake: note ${J(nWake.text)}, form postIn ${fWake.postIn} open ${fWake.open}; log to here ${J(saidAt(log1))}; press 2: ${p2 ? J({ n: p2.n.text, said: p2.said, form: p2.f }) : '-'}${again ? '; after tap-away and afresh: ' + J({ n: again.n.text, form: again.f }) : ''}; Bandit on 142 Users ${J(w)}, Quals ${q}; his row ${J(rw)}`
  if (fill === 'full') {
    const ok = p1.n.shown && p1.n.text === NDAY && p1.n.inside && p1.f.open && sameTyped && /^2026-07-16/.test(p1.f.postIn) && count(log1, NDAY) === 1 && said(log1).length === 1 && RECEIPT('Bandit').test(p2.n.text) && w['142'] === 1 && q === 1 && rw && /16 Jul|16\/7|2026-07-16/.test(rw.row + rw.editor + rw.vals.join(' '))
    return { ok, saw: base }
  }
  if (fill === 'seat') {
    const ok1 = p1.n.shown && p1.n.text === NDAY && p1.f.open && /^2026-07-16/.test(p1.f.postIn) && count(log1, NDAY) === 1
    return { ok: ok1 ? null : false, saw: base + ' (second press words RECORDED)' }
  }
  const ok = RECEIPT('Bandit').test(p1.n.text) && count(log1, NDAY) === 0 && w['142'] === 1 && rw && /17 Jul|17\/7|2026-07-17/.test(rw.row + rw.editor + rw.vals.join(' '))
  return { ok, saw: base }
})

/* ---------------- R5 - the first walk's PASSes the fixes ran through ---------------- */
await scen('R5a', { state: W, move: SABER }, async s => {
  await L.adminCat(s, 'Users'); await L.openAdd(s); await L.typeIn(s, '#accAddCs', 'Bandit', 'cs')
  await shot(s, 'before')
  const r = await across(s, 'mid')
  const f = await formNow(s), bar = await L.barSq(s)
  const ok = r.first && r.first.text === N1() && r.first.inside && r.first.op > 0.9 && r.said.length === 1 && !f.open && bar === '150'
  return { ok, saw: `first frame ${J(r.first)}; said ${J(r.saidAt)}; held ${held(r.log)} ms; form after ${J({ open: f.open, opener: f.opener })}; bar ${bar}` }
})
await scen('R5b', { state: W, move: { pid: 'prowler', to: '150' }, user: ['ad2', 'a2'] }, async s => {
  await L.adminCat(s, 'Users'); await L.openAdd(s); await L.typeIn(s, '#accAddCs', 'Bandit', 'cs')
  await shot(s, 'before')
  const r = await across(s, 'mid')
  const st = { bar: await L.barSq(s), badge: await L.badge(s), page: await L.curPage(s), tabs: await L.navTabs(s) }
  await shot(s, 'landed')
  const ok = r.first && r.first.text === N1() && r.first.inside && r.first.op > 0.9 && r.said.length === 1 && st.page === 'viewsched' && /member/i.test(st.badge || '') && st.bar === '150' && !st.tabs.includes('admin')
  return { ok, saw: `first frame ${J(r.first)}; said ${J(r.saidAt)}; landed ${J(st)}` }
})
/* R5c - the plain-user round of "+ Add a person" on 142, from Users and (lesson 12) from Quals */
await scen('R5c-users', { state: W }, async s => {
  await L.adminCat(s, 'Users')
  const before = await L.findUsers(s, 'Bandit')
  const f1 = await L.openAdd(s)
  await L.typeIn(s, '#accAddCs', 'Bandit', 'cs')
  await tap(s, '#accAddCancel', 'cancel', 600)
  const fc = await formNow(s)
  const f2 = await L.openAdd(s)
  await L.fullForm(s, 'Bandit')
  const rc = await receiptAfter(s, 'add')
  await L.sleep(4500)
  await s.page.keyboard.press('Escape'); await s.page.waitForTimeout(600)
  const fe = await formNow(s); await shot(s, 'after-escape')
  const u = (await L.findUsers(s, 'Bandit')).filter(x => /^Bandit/.test(x || '')).length
  const q = await L.onQuals(s, 'Bandit')
  const ok = before.filter(x => /^Bandit/.test(x || '')).length === 0 && f1.open && !fc.open && fc.opener && f2.open && f2.cs === '' && RECEIPT('Bandit').test(rc.n.text) && u === 1 && q === 1
  return { ok, saw: `opened ${J(f1)}; after Cancel ${J(fc)}; opened again ${J(f2)}; Add: ${J(rc.n)}, form after ${J(rc.f)}; after Escape ${J(fe)}; Bandit on Users ${u}, Quals ${q}` }
})
await scen('R5c-quals', { state: W }, async s => {
  await L.go(s, 'quals')
  await tap(s, '#qAddToggle', 'quals-add', 1200)
  const f1 = await formNow(s), pg = await L.curPage(s)
  const proof = await s.page.evaluate(() => { const e = document.querySelector('#accAddCs'); if (!e) return null; const r = e.getBoundingClientRect(); return { top: Math.round(r.top), inView: r.top >= 0 && r.bottom <= innerHeight } })
  await L.fullForm(s, 'Bandit')
  const rc = await receiptAfter(s, 'add')
  await L.sleep(4500)
  await s.page.keyboard.press('Escape'); await s.page.waitForTimeout(600)
  const fe = await formNow(s); await shot(s, 'after-escape')
  const u = (await L.findUsers(s, 'Bandit')).filter(x => /^Bandit/.test(x || '')).length
  const q = await L.onQuals(s, 'Bandit')
  const ok = pg === 'admin' && f1.open && proof?.inView && RECEIPT('Bandit').test(rc.n.text) && u === 1 && q === 1
  return { ok, saw: `Quals' + Add person -> page ${pg}, form ${J(f1)}, callsign box ${J(proof)}; Add: ${J(rc.n)}, form after ${J(rc.f)}; after Escape ${J(fe)}; Bandit on Users ${u}, Quals ${q}` }
})
await L.closeAll()
say('p-walk done')
