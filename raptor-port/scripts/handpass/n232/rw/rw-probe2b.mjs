// rw-probe2b - item 2(b)'s reading, desktop: what leaving Admin -> Users for the Leave War does to an open row by itself
// (C1 no search, C2 zzqq typed, both without posting), and the posting made from a SECOND TAB of the same browser while
// Admin -> Users stays on screen in the first (C3 with zzqq, then cleared). Every step a press.
// node scripts/handpass/n232/rw/rw-probe2b.mjs [c1,c2,c3]
import * as E from './e-lib.mjs'
import * as M from './e-more.mjs'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
const ONLY = (process.argv[2] || 'c1,c2,c3').split(',')
const PEO = '#page-admin [data-testid="acc-groups"]'
const where = (w, pid) => w.page.evaluate(pid => {
  const r = document.querySelector(`#page-admin .acc-row[data-person="${pid}"]`)
  if (!r) return { where: 'gone' }
  const g = r.closest('#accOutList') ? 'Outgoing' : r.closest('#accInList') ? 'Incoming' : r.closest('[data-testid="acc-groups"]') ? 'People' : 'other'
  const ed = r.querySelector('.acc-edit'); const inp = ed ? ed.querySelector('#accEdName, #accGiveName') : null
  return { where: g, open: !!ed, typed: inp ? inp.value : null }
}, pid)
const st = JSON.parse(readFileSync(resolve(E.TMP, 'world.json'), 'utf8'))
const poll = w => w.page.evaluate(() => { window.__notes = []; setInterval(() => { const t = document.getElementById('toastEl'); if (t && t.style.opacity !== '0' && getComputedStyle(t).opacity !== '0') { const s = t.textContent.replace(/\s+/g, ' ').trim(); if (s && window.__notes.at(-1) !== s) window.__notes.push(s) } }, 50) })
const notes = w => w.page.evaluate(() => window.__notes || [])
async function openTyped(w) {
  await E.signIn(w, 'ad9'); await E.users(w); await w.page.evaluate(() => scrollTo(0, 0)); await poll(w)
  await E.tap(w, `${PEO} .acc-row[data-person="osp9"] .acc-tap`, 700); await w.page.fill('#accEdName', 'osp9x'); await E.sleep(300)
}
async function back(w) { await E.go(w, 'admin'); await E.sleep(600); return !!(await w.page.locator('#accTop:visible').count()) }
for (const [id, find] of [['c1', ''], ['c2', 'zzqq']]) {
  if (!ONLY.includes(id)) continue
  const w = await E.world({ phone: false, state: st }); try {
    await openTyped(w); if (find) { await w.page.fill('#accFind', find); await E.sleep(600) }
    await E.go(w, 'leavewar'); await E.sleep(1500); const lw = await E.shot(w, `P2b-${id}-on-leavewar`)
    const kept = await back(w); const f = await w.page.inputValue('#accFind').catch(() => null); const r0 = await where(w, 'osp9'); const s0 = await M.panelPic(w, `P2b-${id}-back`)
    if (f) { await w.page.fill('#accFind', ''); await E.sleep(600) }
    const r1 = await where(w, 'osp9'); const s1 = await M.panelPic(w, `P2b-${id}-cleared`)
    E.row(`P2b-${id} row open on People typed${find ? ', ' + find : ''}; to the Leave War and back, nothing posted`, 'RECORD', { usersSectionShownOnReturn: kept, searchOnReturn: f, onReturn: r0, afterClear: r1, notes: await notes(w), errs: w.errs }, [lw, s0, s1])
  } finally { await E.close(w) }
}
if (ONLY.includes('c3')) {
  const w = await E.world({ phone: false, state: st }); try {
    await openTyped(w); await w.page.fill('#accFind', 'zzqq'); await E.sleep(600)
    const s0 = await M.panelPic(w, 'P2b-c3-1-zzqq')
    const tab2 = await w.ctx.newPage(); await tab2.goto(E.ORIGIN + '/'); await E.sleep(2500)
    const signedOut = !!(await tab2.locator('#luser:visible').count())
    const w2 = { ctx: w.ctx, page: tab2, phone: false, errs: [], user: signedOut ? null : 'ad9' }
    tab2.on('pageerror', e => w2.errs.push(String(e).slice(0, 200)))
    if (signedOut) await E.signIn(w2, 'ad9'); else { await tab2.addStyleTag({ content: '*{scroll-behavior:auto !important}' }) }
    const po = await M.postOut(w2, 'Osprey', 'sans', '2027-01-04')
    const t2 = await E.shot(w2, 'P2b-c3-2-tab2-posted')
    await w.page.bringToFront(); await E.sleep(1500)
    const r0 = await where(w, 'osp9'); const f = await w.page.inputValue('#accFind'); const s1 = await M.panelPic(w, 'P2b-c3-3-tab1-front')
    await w.page.fill('#accFind', ''); await E.sleep(700)
    const r1 = await where(w, 'osp9'); const s2 = await M.panelPic(w, 'P2b-c3-4-cleared')
    const ok = r1.where === 'Outgoing' && r1.open && r1.typed === 'osp9x' && !(await notes(w)).some(n => /Osprey/.test(n))
    E.row('P2b-c3 row open on People typed; zzqq; Osprey posted out from a second tab of the same browser; tab 1 to the front; cleared', ok ? 'PASS' : 'FAIL', { tab2StartedSignedOut: signedOut, posted: po.line || po.why, tab1Before: { search: f, row: r0 }, afterClear: r1, notes: await notes(w), errs: [...w.errs, ...w2.errs] }, [s0, t2, s1, s2])
  } finally { await E.close(w) }
}
await E.closeAll()
/* C4: the top bar's Undo pressed on Admin -> Users, undoing Osprey's posting made just before on the Leave War: his row
   open under Outgoing, typed, "zzqq" typed; Undo; where the page goes; back; cleared */
if (ONLY.includes('c4')) {
  const w = await E.world({ phone: false, state: st }); try {
    await E.signIn(w, 'ad9'); const po = await M.postOut(w, 'Osprey', 'sans', '2027-01-04'); await E.users(w); await w.page.evaluate(() => scrollTo(0, 0)); await poll(w)
    await E.tap(w, `#accOutList .acc-row[data-person="osp9"] .acc-tap`, 700); await w.page.fill('#accEdName', 'osp9x'); await E.sleep(300)
    await w.page.fill('#accFind', 'zzqq'); await E.sleep(600); const s0 = await M.panelPic(w, 'P2b-c4-1-zzqq')
    const undoTitle = await w.page.getAttribute('#undoBtn', 'title').catch(() => null)
    await E.tap(w, '#undoBtn', 1500); const page1 = await E.curPage(w); const n1 = await E.noteNow(w); const s1 = await E.shot(w, 'P2b-c4-2-after-undo')
    let kept = null; if (page1 !== 'admin') kept = await back(w)
    const f = await w.page.inputValue('#accFind').catch(() => null); const r0 = await where(w, 'osp9')
    if (f) { await w.page.fill('#accFind', ''); await E.sleep(700) }
    const r1 = await where(w, 'osp9'); const s2 = await M.panelPic(w, 'P2b-c4-3-cleared')
    E.row('P2b-c4 Osprey posted out; row open under Outgoing typed; zzqq; the top bar Undo on Admin -> Users; cleared', 'RECORD', { posted: po.line, undoTitle, pageAfterUndo: page1, noteAtUndo: n1, cameBack: kept, searchThen: f, rowThen: r0, afterClear: r1, notes: await notes(w), errs: w.errs }, [s0, s1, s2])
  } finally { await E.close(w) }
}
await E.closeAll()
