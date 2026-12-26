// rw-item4b - the U5 re-walk's item 4, its RECORD: Kestrel on 149 with Hunter's row open in "From other squadrons"
// (View picked, not saved); Saber, in a second tab of the same browser (the app's sign-in is per tab: it starts signed
// out), takes Hunter's Plan of 149 on 142's page and Saves; the second tab reloaded. Then (A) Kestrel's tab to the front,
// Save pressed on the open row; (B) a fresh run: Kestrel's tab reloaded instead. Desktop. Every step a press.
// node scripts/handpass/n232/rw/rw-item4b.mjs [a,b]
import * as E from './e-lib.mjs'
import * as M from './e-more.mjs'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
const ONLY = (process.argv[2] || 'a,b').split(',')
const st = JSON.parse(readFileSync(resolve(E.TMP, 'world.json'), 'utf8'))
const poll = w => w.page.evaluate(() => { window.__notes = []; setInterval(() => { const t = document.getElementById('toastEl'); if (t && t.style.opacity !== '0' && getComputedStyle(t).opacity !== '0') { const s = t.textContent.replace(/\s+/g, ' ').trim(); if (s && window.__notes.at(-1) !== s) window.__notes.push(s) } }, 50) })
const notes = w => w.page.evaluate(() => window.__notes || [])
const hunterLine = (w, num) => w.page.evaluate(num => { const g = document.querySelector(`#page-admin .acc-edit [aria-label="Access to ${num}"]`); return g ? [...g.querySelectorAll('button[data-line]')].find(b => b.getAttribute('aria-pressed') === 'true')?.dataset.line ?? null : null }, num)
async function setup(id) {
  const w = await E.world({ phone: false, state: st })
  await E.signIn(w, 'ad9'); await E.users(w); await w.page.evaluate(() => scrollTo(0, 0)); await poll(w)
  await E.tap(w, M.rowIn(E.PID.ad2, 'oth'), 700); await E.tap(w, E.lineBtn(149, 'view'), 400)
  const g0 = await M.groups(w); const o0 = await E.openRow(w); const s0 = await M.panelPic(w, `I4b-${id}-1-kestrel-hunter-open-view`)
  const tab2 = await w.ctx.newPage(); await tab2.goto(E.ORIGIN + '/'); await E.sleep(2500)
  const w2 = { ctx: w.ctx, page: tab2, phone: false, errs: [], user: null }
  tab2.on('pageerror', e => w2.errs.push('PAGEERROR ' + String(e).slice(0, 200)))
  tab2.on('console', m => { if (m.type() === 'error') w2.errs.push('CONSOLE ' + m.text().slice(0, 200)) })
  const startedOut = !!(await tab2.locator('#luser:visible').count())
  if (startedOut) await E.signIn(w2, 'ad')
  await E.pick(w2, 142); await E.users(w2)
  await E.tap(w2, M.rowIn(E.PID.ad2, 'people'), 700); const before149 = await hunterLine(w2, 149)
  await E.tap(w2, E.lineBtn(149, 'none'), 400); await E.tap(w2, '#accEdSave', 1000); const n2 = await E.noteNow(w2)
  await tab2.reload(); await E.sleep(2500); const s2 = await E.shot(w2, `I4b-${id}-2-saber-tab-after-reload`)
  if (await tab2.locator('#luser:visible').count()) { await E.signIn(w2, 'ad') }
  await E.pick(w2, 142); await E.users(w2); await E.tap(w2, M.rowIn(E.PID.ad2, 'people'), 700); const after149 = await hunterLine(w2, 149); await E.tap(w2, '#accEdCancel', 400)
  return { w, w2, tab2, g0, o0, s0, s2, saber: { tab2StartedSignedOut: startedOut, hunter149Before: before149, saveNote: n2, hunter149AfterReload: after149 } }
}
if (ONLY.includes('a')) {
  const { w, w2, tab2, g0, o0, s0, s2, saber } = await setup('a'); try {
    await w.page.bringToFront(); await E.sleep(1500)
    const g1 = await M.groups(w); const o1 = await E.openRow(w); const s3 = await M.panelPic(w, 'I4b-a-3-kestrel-tab-front')
    await w.page.evaluate(() => { window.__notes = [] })
    let pressed = false
    if (o1) { await w.page.click('#accEdSave'); pressed = true; await E.sleep(120) }
    const n0 = await E.noteNow(w); await E.sleep(1200)
    const g2 = await M.groups(w); const o2 = await E.openRow(w); const ns = await notes(w); const s4 = await M.panelPic(w, 'I4b-a-4-after-save')
    await w.page.screenshot({ path: resolve(E.OUT, 'I4b-a-5-after-save-viewport.png') })
    await w.page.reload(); await E.sleep(2500); if (await w.page.locator('#luser:visible').count()) await E.signIn(w, 'ad9')
    await E.users(w); await w.page.evaluate(() => scrollTo(0, 0)); const g3 = await M.groups(w)
    const s5 = await M.panelPic(w, 'I4b-a-6-kestrel-after-reload')
    await M.setG(w, M.G.vo, true); const g4 = await M.groups(w); let hl = null
    if (g4.vo?.rows.some(r => r.pid === E.PID.ad2)) { await E.tap(w, M.rowIn(E.PID.ad2, 'vo'), 700); hl = await E.openRow(w) }
    const s6 = await M.panelPic(w, 'I4b-a-7-kestrel-viewonly-hunter-open')
    if (hl) await E.tap(w, '#accEdCancel', 400)
    g3.voNamedOpen = g4.vo?.rows.map(r => r.name); g3.hunterRowInViewOnly = hl ? hl.lines : null
    let held = null; const inBlock = g3.oth?.rows.some(r => r.pid === E.PID.ad2); const inVo = g3.vo?.rows.some(r => r.pid === E.PID.ad2)
    E.row('I4b-a Kestrel: Hunter\'s block row open, View picked; Saber takes his Plan of 149 in a second tab, reloads; Kestrel\'s tab to the front; Save', 'RECORD', {
      before: { block: g0.oth?.words, named: g0.oth?.rows.map(r => r.name), open: o0?.pid }, saber,
      kestrelFront: { block: g1.oth?.words, named: g1.oth?.rows.map(r => r.name), open: o1?.pid ?? null },
      savePressed: pressed, noteAtSave: n0, notes: ns, afterSave: { block: g2.oth?.words, named: g2.oth?.rows.map(r => r.name), vo: g2.vo?.words, open: o2?.pid ?? null },
      afterKestrelReload: { block: g3.oth?.words, named: g3.oth?.rows.map(r => r.name), vo: g3.vo?.words, voNamed: g3.vo?.rows.map(r => r.name), hunterInBlock: inBlock, hunterInViewOnly: inVo },
      errs: [...w.errs, ...w2.errs] }, [s0, s2, s3, s4, 'I4b-a-5-after-save-viewport.png', s5, s6])
  } finally { await E.close(w) }
}
if (ONLY.includes('b')) {
  const { w, w2, g0, o0, s0, s2, saber } = await setup('b'); try {
    await w.page.bringToFront(); await w.page.reload(); await E.sleep(2500)
    const signedOut = !!(await w.page.locator('#luser:visible').count()); if (signedOut) await E.signIn(w, 'ad9')
    await E.users(w); await w.page.evaluate(() => scrollTo(0, 0)); await poll(w)
    const g1 = await M.groups(w); const o1 = await E.openRow(w); const s3 = await M.panelPic(w, 'I4b-b-3-kestrel-reloaded')
    await M.setG(w, M.G.vo, true); const g2 = await M.groups(w); const s4 = await M.panelPic(w, 'I4b-b-4-viewonly-open')
    E.row('I4b-b Kestrel: Hunter\'s block row open, View picked; Saber takes his Plan of 149 in a second tab, reloads; Kestrel\'s tab reloaded', 'RECORD', {
      before: { block: g0.oth?.words, named: g0.oth?.rows.map(r => r.name), open: o0?.pid }, saber, kestrelSignedOutByReload: signedOut,
      after: { block: g1.oth?.words, named: g1.oth?.rows.map(r => r.name), open: o1?.pid ?? null, vo: g2.vo?.words, voNamed: g2.vo?.rows.map(r => r.name) },
      folds: await w.page.evaluate(() => [...document.querySelectorAll('#page-admin [data-fold]')].map(b => b.textContent.trim())),
      errs: [...w.errs, ...w2.errs] }, [s0, s2, s3, s4])
  } finally { await E.close(w) }
}
E.dump('res-item4b.json'); await E.closeAll()
