// rw-a3 v1 - U6 re-walk, step 3, Astra 3: a man posted out with NO outcome is not counted after his date, his row still
// listed and tagged. Staged by presses on the frozen build, his iPhone (WebKit; walker P's library and walker P's own
// post-out presses from p-s7, the Leave War's post-out sheet): world `world` (142 "People · 61"), Hunter (142's admin)
// posts Nomad out with no outcome chip pressed and his first day away TODAY (so his date has come, no clock moved). Read
// before and after: Admin -> Squadrons' count for 142, Users' People heading and Nomad's row and tag on 142; then Saber
// (master admin) on 149's Users, where 142 is a folded group whose heading carries 142's count as of today.
// Control: Nomad posted out the same way to SANS (D283: he stays the squadron's SANS man — still counted).
// P_DIST/P_BUNDLE/P_OUT/P_LOG set by the runner; RW_TAG names the build.
import { open, signIn, go, users, adminCat, pick, map, compact, shot, say, J, closeAll, done, settle, sleep, tapAt, boxOf, row, dump, noteNow, vis, rowSel, toTop } from '../p/p-lib.mjs'
say('rw-a3 v1')
const TAG = process.env.RW_TAG || 'A3'
const TT = id => `[data-testid="${id}"]`
const TODAY = (() => { const sg = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Singapore' })); return `${sg.getFullYear()}-${String(sg.getMonth() + 1).padStart(2, '0')}-${String(sg.getDate()).padStart(2, '0')}` })()
let s, P
const dtap = async (sel, ms = 600) => { const l = P.locator(sel).filter({ visible: true }).first(); await l.scrollIntoViewIfNeeded().catch(() => {}); await l.tap({ timeout: 8000 }); await sleep(ms) }
async function signOut() { await tapAt(s, '#burger', null, 700); if (await boxOf(s, '#drawerLogout')) await tapAt(s, '#drawerLogout', null, 900); else await dtap('#drawerLogout'); await P.waitForSelector('#luser:visible', { timeout: 15000 }); s.who = null }
async function pickDate(boxSel, iso) {
  await dtap(boxSel, 600)
  for (let i = 0; i < 4; i++) { const d = P.locator(`.dcal-card [data-iso="${iso}"]`).filter({ visible: true }); if (await d.count()) { await d.first().tap(); await sleep(600); return true } const nx = P.locator('.dcal-card .dcal-nav[aria-label="Next month"]').filter({ visible: true }); if (!(await nx.count())) break; await nx.first().tap(); await sleep(400) }
  return false
}
// walker P's p-s7 postOut, with the sheet pictured before Confirm
async function postOut(cs, outcome, iso, tag) {
  await go(s, 'leavewar'); await sleep(1500)
  if (await P.locator(TT('lw-tab-grid')).filter({ visible: true }).count()) await dtap(TT('lw-tab-grid'), 800)
  const pid = await P.evaluate(cs => { const r = [...document.querySelectorAll('[data-testid^="person-"]')].find(e => e.textContent.trim().startsWith(cs)); return r ? r.dataset.testid.replace('person-', '') : null }, cs)
  if (!pid) return { ok: false, why: 'no person ' + cs }
  const cell = TT(`cell-${pid}-${iso}`)
  for (let i = 0; i < 3 && !(await P.locator(cell).filter({ visible: true }).count()); i++) await dtap(TT('month-DEC'), 1200)
  if (!(await P.locator(cell).count())) return { ok: false, why: 'no cell' }
  await dtap(cell, 800); await dtap(TT('bid-more'), 500); await dtap(TT('bid-postout'), 700)
  const chips = {}
  for (const o of ['overseas', 'sans', 'delete']) { const chip = P.locator(TT('po-' + o)).filter({ visible: true }).first(); if (!(await chip.count())) continue; const on = (await chip.getAttribute('aria-pressed')) === 'true'; if (on !== (o === outcome)) { await chip.tap(); await sleep(400) } chips[o] = await chip.getAttribute('aria-pressed') }
  const d0 = await P.locator(TT('po-date')).first().getAttribute('data-value').catch(() => null)
  if (d0 !== iso) await pickDate(TT('po-date'), iso)
  const lineW = (await P.locator(TT('po-line')).first().innerText().catch(() => '')).replace(/\s+/g, ' ')
  await P.screenshot({ path: `${process.env.P_OUT}/${tag}-sheet.png` })
  await dtap(TT('po-confirm'), 900)
  const note = await noteNow(s)
  await P.screenshot({ path: `${process.env.P_OUT}/${tag}-posted.png` })
  if (await P.locator('[data-testid="bid-cancel"]').filter({ visible: true }).count()) { await P.keyboard.press('Escape'); await sleep(400) }
  return { ok: true, cs, pid, outcome, chips, date: d0, line: lineW, note }
}
async function read(tag) {
  await adminCat(s, 'Squadrons'); await settle(s); await sleep(400)
  const sq = await P.evaluate(() => [...document.querySelectorAll('#page-admin *')].filter(e => e.children.length === 0 && /^\s*14[29]\b|^\s*150\b/.test(e.textContent) && e.getBoundingClientRect().width > 1).map(e => (e.closest('tr, li, .sq-row, [class*="row"]') || e.parentElement).textContent.replace(/\s+/g, ' ').trim().slice(0, 80)))
  await P.screenshot({ path: `${process.env.P_OUT}/${tag}-squadrons.png` })
  await users(s); await sleep(300)
  const head = await P.evaluate(() => document.getElementById('accPeopleHead')?.textContent.replace(/\s+/g, ' ').trim())
  const nomad = await P.evaluate(() => { const r = [...document.querySelectorAll('#page-admin .acc-row[data-person]')].find(r => (r.querySelector('.acc-name')?.childNodes[0]?.textContent || '').trim() === 'Nomad'); if (!r) return null; return { text: r.textContent.replace(/\s+/g, ' ').trim().slice(0, 120), group: r.closest('#accOutList') ? 'Outgoing' : r.closest('#accInList') ? 'Incoming' : r.closest('#accArchList') ? 'Archived' : 'People' } })
  const sel = await rowSel(s, 'Nomad')
  if (sel) { const b = await boxOf(s, sel); if (b) { await P.evaluate(y => window.scrollBy(0, y), b.y - 300); await settle(s); const b2 = await boxOf(s, `.acc-row[data-pwrow="Nomad"]`); await P.screenshot({ path: `${process.env.P_OUT}/${tag}-nomad-row.png`, clip: { x: 0, y: Math.max(0, b2.y - 40), width: 402, height: Math.min(200, 874 - Math.max(0, b2.y - 40)) } }) } }
  await toTop(s)
  return { squadrons: sq, peopleHead: head, nomad, map: compact(await map(s)).slice(0, 300) }
}
async function foldOn149(tag) {
  await signOut(); await signIn(s, 'ad')
  await pick(s, 149); await users(s); await sleep(300)
  const folds = await P.evaluate(() => [...document.querySelectorAll('#page-admin [data-fold]')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.textContent.replace(/\s+/g, ' ').trim()))
  const f = await P.evaluate(() => { const e = [...document.querySelectorAll('#page-admin [data-fold]')].find(e => e.getBoundingClientRect().width > 1 && /142/.test(e.textContent)); if (!e) return null; e.scrollIntoView({ block: 'center' }); return true })
  await settle(s)
  if (f) { const b = await P.evaluate(() => { const e = [...document.querySelectorAll('#page-admin [data-fold]')].find(e => e.getBoundingClientRect().width > 1 && /142/.test(e.textContent)); const r = e.getBoundingClientRect(); return { y: r.top } }); await P.screenshot({ path: `${process.env.P_OUT}/${tag}-149-fold.png`, clip: { x: 0, y: Math.max(0, b.y - 60), width: 402, height: 160 } }) }
  return folds
}
for (const outcome of ['none', 'sans']) {
  const tag = `${TAG}-${outcome}`
  s = await open('world'); P = s.page
  try {
    await signIn(s, 'ad2')
    const before = await read(`${tag}-0-before`)
    const po = await postOut('Nomad', outcome, TODAY, `${tag}-1`)
    say('posted', J(po))
    const after = await read(`${tag}-2-after`)
    const folds = await foldOn149(`${tag}-3`)
    const n0 = +(before.squadrons.find(x => /^142/.test(x))?.match(/(\d+)\s*(people|person)/)?.[1] ?? NaN)
    const n1 = +(after.squadrons.find(x => /^142/.test(x))?.match(/(\d+)\s*(people|person)/)?.[1] ?? NaN)
    const fold142 = folds.find(f => /142/.test(f))
    const verdict = !po.ok ? 'NOT REACHED' : outcome === 'none'
      ? (n1 === n0 - 1 && after.nomad && /posted out/.test(after.nomad.text) ? 'PASS' : 'FAIL')
      : (n1 === n0 ? 'PASS' : 'RECORD')
    row(`${tag}`, verdict, { today: TODAY, posting: po, before, after, count142: [n0, n1], fold142on149: fold142, folds }, [`${tag}-1-sheet.png`, `${tag}-1-posted.png`, `${tag}-0-before-squadrons.png`, `${tag}-2-after-squadrons.png`, `${tag}-2-after-nomad-row.png`, `${tag}-3-149-fold.png`])
  } catch (e) { say('ERROR', String(e.stack || e).slice(0, 400)); row(tag, 'NOT REACHED', String(e).slice(0, 200)); await P.screenshot({ path: `${process.env.P_OUT}/${tag}-error.png` }).catch(() => {}) }
  say('errs', J(s.errs)); row(`${tag} console`, s.errs.length ? 'FAIL' : 'PASS', s.errs)
  await done(s)
}
dump(`rw-${TAG}.json`); await closeAll()
