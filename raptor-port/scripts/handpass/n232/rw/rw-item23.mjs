// rw-item23 - the U5 re-walk's items 2 (fix A: a row he put away by his search follows its own man; desktop and phone)
// and 3 (fix B: another control's press after the day moved; desktop). Each case a fresh copy of the rw base world
// (d/world.json, p/world.json), Kestrel signed in on 149, every set-up a press.
// A DAY PASSING is a stand-in (the scenario list's rule): the TEST BROWSER's clock (Playwright's, installed at the real
// time when the context opens) is fast-forwarded to 00:00:01 of T+1 (Singapore) while another tab is in front - the
// jump fires the app's own midnight timer once - then the page is brought to the front. Never the PC's clock.
// Item 3 instead SETS the clock past midnight with no timer fired (as walker E's U31-6 did).
// Notes: a reader polls #toastEl by id every 50 ms from before the case's first press (a box made later is read too).
// node scripts/handpass/n232/rw/rw-item23.mjs [d2a,d2b,d2c,p2a,p2b,p2c,d3]   (from raptor-port/)
import * as E from './e-lib.mjs'
import * as Q from './q-lib.mjs'
import * as M from './e-more.mjs'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
const ONLY = (process.argv[2] || 'd2a,d2b,d2c,p2a,p2b,p2c,d3').split(',')
const T1 = M.sgDay(1)
E.say('rw-item23 v1 T+1', T1)
const OUTL = '#accOutList', INL = '#accInList', PEO = '#page-admin [data-testid="acc-groups"]'
const rowSel = (box, pid) => `${box} .acc-row[data-person="${pid}"] .acc-tap`
const where = (w, pid) => w.page.evaluate(pid => {
  const r = document.querySelector(`#page-admin .acc-row[data-person="${pid}"]`)
  if (!r) return { where: 'gone' }
  const g = r.closest('#accOutList') ? 'Outgoing' : r.closest('#accInList') ? 'Incoming' : r.closest('#accArchList') ? 'Archived' : r.closest('[data-testid="acc-groups"]') ? 'People' : r.closest('#accOtherList') ? 'block' : 'other'
  const ed = r.querySelector('.acc-edit')
  const inp = ed ? ed.querySelector('#accEdName, #accGiveName') : null
  return { where: g, open: !!ed, typed: inp ? inp.value : null, sub: (r.querySelector('.acc-sub')?.textContent || '').replace(/\s+/g, ' ').trim() }
}, pid)
const heads = w => w.page.evaluate(() => [...document.querySelectorAll('#page-admin .od-head h4, #page-admin .od-ghead, #accArchToggle, #accNoMatch')].filter(e => e.getBoundingClientRect().height > 1).map(e => e.textContent.replace(/\s+/g, ' ').trim()))
async function poller(w) {
  await w.page.evaluate(() => { window.__notes = []; if (window.__poll) return; window.__poll = 1; const tick = () => { const t = document.getElementById('toastEl'); if (t && getComputedStyle(t).opacity !== '0' && t.style.opacity !== '0') { const s = t.textContent.replace(/\s+/g, ' ').trim(); if (s && window.__notes[window.__notes.length - 1] !== s) window.__notes.push(s) } }; setInterval(tick, 50) })
}
const notesSeen = w => w.page.evaluate(() => window.__notes || [])
const clearNotes = w => w.page.evaluate(() => { window.__notes = [] })
async function midnight(w, L, { fire = true } = {}) {
  await w.ctx.clock.runFor(13000).catch(() => {}); await L.sleep(300)
  await clearNotes(w)
  const other = await w.ctx.newPage(); await other.goto('about:blank'); await other.bringToFront(); await L.sleep(300)
  const ms = await w.page.evaluate(t => new Date(t).getTime() - Date.now(), T1 + 'T00:00:01+08:00')
  let how
  if (fire) { await w.ctx.clock.fastForward(Math.max(1000, ms)); await w.ctx.clock.runFor(1500); how = `page clock run forward ${Math.round(ms / 60000)} min to 00:00:01 of ${T1}, the app's midnight timer fired` }
  else { await w.ctx.clock.setSystemTime(new Date(T1 + 'T00:00:01+08:00')); how = `page clock SET to 00:00:01 of ${T1}, no timer fired, nothing brought to the front` }
  if (fire) { await w.page.bringToFront(); await L.sleep(300) }
  await other.close().catch(() => {})
  if (fire) { await w.ctx.clock.runFor(2500); await L.sleep(800) }
  const now = await w.page.evaluate(() => new Date().toString().slice(0, 24))
  L.FACT('midnight', { how, now })
  return { how, now }
}
/* a press: desktop a click; phone a tap with a picture within ~100 ms of the lift, then the settled picture */
async function press(w, L, sel, name, settle = 700) {
  if (w.phone) { const [a, b] = await L.press(w, sel, name, settle); return [a, b] }
  await L.tap(w, sel, settle); return [await L.shot(w, name)]
}
const pic = async (w, L, name) => { await w.page.locator('#page-admin .acc-edit').first().scrollIntoViewIfNeeded().catch(() => {}); return L.shot(w, name) }
const setFind = async (w, L, s) => { await w.page.fill('#accFind', s); await L.sleep(700); if (w.phone) { await w.page.evaluate(() => document.activeElement?.blur?.()); await L.sleep(200) } }
async function typeIn(w, L, val, name) {
  const sel = (await w.page.locator('#page-admin .acc-edit #accEdName').count()) ? '#page-admin .acc-edit #accEdName' : '#page-admin .acc-edit #accGiveName'
  const shots = await press(w, L, sel, name, 300)
  await w.page.fill(sel, val); await L.sleep(300)
  if (w.phone) { await w.page.evaluate(() => document.activeElement?.blur?.()); await L.sleep(200) }
  return { sel, shots }
}
const fresh = async (L, phone) => {
  const st = JSON.parse(readFileSync(resolve(L.TMP, 'world.json'), 'utf8'))
  return L.world({ phone, state: st, clock: phone ? Date.now() : true })
}
const run = async (L, id, fn) => { try { await fn() } catch (e) { L.row(id, 'NOT WALKED', 'script stopped: ' + String(e).slice(0, 400)) } }
/* back to Admin -> Users after another page: the Users section pressed only if the admin categories show */
async function backToUsers(w, L) {
  await L.go(w, 'admin'); await L.sleep(500)
  const inUsers = await w.page.locator('#accTop:visible').count()
  if (!inUsers) { if (await w.page.locator('.adm-back:visible').count()) await L.tap(w, '.adm-back', 600); await L.tap(w, w.page.locator('#page-admin button.adm-cat').filter({ visible: true }).filter({ hasText: /^\s*Users/ }).first(), 900) }
  return !!inUsers
}

const ED = { ...E, postOut: M.postOut, archiveRestore: M.archiveRestore }
for (const [phone, L, tag] of [[false, ED, 'd'], [true, Q, 'p']]) {
  /* 2a: Osprey out from tomorrow (no outcome); his row open under Outgoing; a sign-in typed; zzqq; midnight; cleared */
  if (ONLY.includes(tag + '2a')) await run(L, `I2a-${tag}`, async () => {
    const w = await fresh(L, phone); try {
      await L.signIn(w, 'ad9'); const po = await L.postOut(w, 'Osprey', null, T1); await L.users(w); await w.page.evaluate(() => scrollTo(0, 0))
      await poller(w)
      const s1 = await press(w, L, rowSel(OUTL, 'osp9'), `I2a-${tag}-1-open-under-outgoing`)
      const ty = await typeIn(w, L, 'osp9x', `I2a-${tag}-2-signin-field`)
      const w0 = await where(w, 'osp9'); const s2 = await pic(w, L, `I2a-${tag}-3-typed`)
      await setFind(w, L, 'zzqq'); const hz = await heads(w); const wz = await where(w, 'osp9'); const s3 = await L.shot(w, `I2a-${tag}-4-zzqq`)
      const m = await midnight(w, L)
      const hm = await heads(w); const s4 = await L.shot(w, `I2a-${tag}-5-after-midnight-still-zzqq`)
      await setFind(w, L, ''); await L.sleep(400)
      const w1 = await where(w, 'osp9'); const h1 = await heads(w); const notes = await notesSeen(w); const s5 = await pic(w, L, `I2a-${tag}-6-cleared`)
      const ok = w1.where === 'People' && w1.open && w1.typed === 'osp9x' && !notes.some(n => /Osprey/.test(n))
      L.row(`I2a-${tag} Osprey out tomorrow, row open under Outgoing, typed; zzqq; midnight; cleared`, ok ? 'PASS' : 'FAIL', { posted: po.line || po.why, typedIn: ty.sel, before: w0, zzqq: { heads: hz, row: wz }, midnight: m, afterMidnightHeads: hm, afterClear: w1, heads: h1, notesSinceMidnight: notes, errs: w.errs }, [...s1, ...ty.shots, s2, s3, s4, s5])
    } finally { await L.close(w) }
  })
  /* 2b: Osprey's row open on People, typed; zzqq; a posting out set for him on the Leave War; back; the search cleared */
  if (ONLY.includes(tag + '2b')) await run(L, `I2b-${tag}`, async () => {
    const w = await fresh(L, phone); try {
      await L.signIn(w, 'ad9'); await L.users(w); await w.page.evaluate(() => scrollTo(0, 0))
      await poller(w)
      const s1 = await press(w, L, rowSel(PEO, 'osp9'), `I2b-${tag}-1-open-on-people`)
      const ty = await typeIn(w, L, 'osp9x', `I2b-${tag}-2-signin-field`)
      const w0 = await where(w, 'osp9')
      await setFind(w, L, 'zzqq'); const wz = await where(w, 'osp9'); const s2 = await L.shot(w, `I2b-${tag}-3-zzqq`)
      await clearNotes(w)
      const po = await L.postOut(w, 'Osprey', 'sans', '2027-01-04')
      const nLW = await notesSeen(w)
      const stayed = await backToUsers(w, L)
      const find = await w.page.inputValue('#accFind').catch(() => null); const wb = await where(w, 'osp9'); const s3 = await L.shot(w, `I2b-${tag}-4-back-on-users`)
      await setFind(w, L, ''); await L.sleep(400)
      const w1 = await where(w, 'osp9'); const h1 = await heads(w); const notes = await notesSeen(w); const s4 = await pic(w, L, `I2b-${tag}-5-cleared`)
      const ok = w1.where === 'Outgoing' && w1.open && w1.typed === 'osp9x' && !notes.some(n => /Osprey’s row|Osprey's row/.test(n))
      L.row(`I2b-${tag} Osprey's row open on People, typed; zzqq; posted out on the Leave War; back; cleared`, ok ? 'PASS' : 'FAIL', { before: w0, zzqq: wz, posted: po.line || po.why, postNote: po.note, notesOnLeaveWar: nLW, usersSectionKept: stayed, searchOnReturn: find, onReturn: wb, afterClear: w1, heads: h1, notesSeen: notes, errs: w.errs }, [...s1, ...ty.shots, s2, s3, s4])
    } finally { await L.close(w) }
  })
  /* 2c: Heron archived, restored with a post-in tomorrow; row open under Incoming, typed; zzqq; midnight; cleared */
  if (ONLY.includes(tag + '2c')) await run(L, `I2c-${tag}`, async () => {
    const w = await fresh(L, phone); try {
      await L.signIn(w, 'ad9'); await L.archiveRestore(w, 'Heron', T1); await L.users(w); await w.page.evaluate(() => scrollTo(0, 0))
      await poller(w)
      const s1 = await press(w, L, rowSel(INL, 'her9'), `I2c-${tag}-1-open-under-incoming`)
      const ty = await typeIn(w, L, 'wkheron@mail', `I2c-${tag}-2-signin-field`)
      const w0 = await where(w, 'her9'); const s2 = await pic(w, L, `I2c-${tag}-3-typed`)
      await setFind(w, L, 'zzqq'); const wz = await where(w, 'her9'); const s3 = await L.shot(w, `I2c-${tag}-4-zzqq`)
      const m = await midnight(w, L)
      await setFind(w, L, ''); await L.sleep(400)
      const w1 = await where(w, 'her9'); const h1 = await heads(w); const notes = await notesSeen(w); const s4 = await pic(w, L, `I2c-${tag}-5-cleared`)
      const ok = w1.where === 'People' && w1.open && w1.typed === 'wkheron@mail' && !notes.some(n => /Heron/.test(n))
      L.row(`I2c-${tag} Heron arriving tomorrow, row open under Incoming, typed; zzqq; midnight; cleared`, ok ? 'PASS' : 'FAIL', { typedIn: ty.sel, before: w0, zzqq: wz, midnight: m, afterClear: w1, heads: h1, notesSinceMidnight: notes, errs: w.errs }, [...s1, ...ty.shots, s2, s3, s4])
    } finally { await L.close(w) }
  })
}

/* 3: a request waiting; Osprey out from tomorrow; his row open under Outgoing, typed; the clock SET past midnight with
   nothing fired; Refuse on the request */
if (ONLY.includes('d3')) await run(ED, 'I3-d', async () => {
  const L = ED, w = await fresh(L, false); const p = w.page; try {
    await p.fill('#luser', 'nova@mail'); await p.fill('#lpass', 'walk1234'); await p.click('#loginForm button[type=submit]'); await p.waitForSelector('#accForm', { timeout: 15000 }).catch(() => {}); await L.sleep(600)
    if (await p.locator('#accSqn').count()) { const v = await p.evaluate(() => [...document.querySelector('#accSqn').options].find(o => o.textContent.trim() === '149')?.value); await p.selectOption('#accSqn', v) }
    await p.fill('#accCs', 'Nova'); await p.fill('#accIni', 'NV')
    await p.selectOption('#accSeat', await p.evaluate(() => [...document.querySelector('#accSeat').options].find(o => /^Pilot/i.test(o.textContent))?.value))
    if (await p.locator('#accCat').count()) await p.selectOption('#accCat', 'C').catch(() => {})
    await L.tap(w, '#accSend', 1200); const reqWords = (await p.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 160)
    if (await p.locator('#accOut:visible').count()) await L.tap(w, '#accOut', 1200)
    await p.waitForSelector('#luser:visible', { timeout: 15000 }).catch(() => {})
    await L.signIn(w, 'ad9'); const po = await L.postOut(w, 'Osprey', null, T1); await L.users(w); await p.evaluate(() => scrollTo(0, 0))
    const reqs0 = await p.evaluate(() => [...document.querySelectorAll('#page-admin .acc-row.req')].map(r => r.textContent.replace(/\s+/g, ' ').trim()))
    await poller(w)
    await L.tap(w, rowSel(OUTL, 'osp9'), 700); const ty = await typeIn(w, L, 'osp9x', 'I3-d-1-signin-field')
    const w0 = await where(w, 'osp9'); const s1 = await M.panelPic(w, 'I3-d-2-before-clock')
    const m = await midnight(w, L, { fire: false })
    const wm = await where(w, 'osp9'); const hm = await heads(w); const s2 = await M.panelPic(w, 'I3-d-3-clock-set-nothing-redrawn')
    await clearNotes(w)
    await p.click('#page-admin [data-decline]', { timeout: 5000 }); await L.sleep(120); const n0 = await L.noteNow(w); await L.sleep(900)
    let dlg = null; if (await p.locator('#dlgOk:visible').count()) { dlg = (await p.locator('#dlg, .dlg, [role="dialog"]').filter({ visible: true }).first().innerText().catch(() => '')).replace(/\s+/g, ' '); await L.tap(w, '#dlgOk', 900) }
    const reqs1 = await p.evaluate(() => [...document.querySelectorAll('#page-admin .acc-row.req')].map(r => r.textContent.replace(/\s+/g, ' ').trim()))
    const waitLine = await p.evaluate(() => document.querySelector('#admNoWaiting')?.textContent.trim() ?? null)
    const w1 = await where(w, 'osp9'); const h1 = await heads(w); const notes = await notesSeen(w); const s3 = await M.panelPic(w, 'I3-d-4-after-refuse')
    await p.screenshot({ path: resolve(E.OUT, 'I3-d-5-after-refuse-viewport.png') })
    const ok = !reqs1.length && w1.where === 'People' && w1.open && w1.typed === 'osp9x' && !notes.some(n => /Osprey/.test(n))
    E.row('I3-d a request waiting; Osprey out tomorrow, row open under Outgoing, typed; clock SET past midnight, nothing fired; Refuse', wm.where === 'Outgoing' ? (ok ? 'PASS' : 'FAIL') : 'RECORD', { request: reqWords, posted: po.line, waitingBefore: reqs0, typedIn: ty.sel, before: w0, clock: m, beforePress: { osprey: wm, heads: hm }, noteAtPress: n0, confirm: dlg, waitingAfter: reqs1, waitLine, after: w1, heads: h1, notesSeen: notes, errs: w.errs }, [s1, s2, s3, 'I3-d-5-after-refuse-viewport.png'])
  } finally { await L.close(w) }
})
E.dump('res-item23.json'); Q.dump('res-item23.json')
await E.closeAll(); await Q.closeAll()
