// e-u33-3 - U33 step 3 again, read closely: Kestrel (149's last admin) posts himself out with Delete from T+1; his row
// read before midnight, after midnight (the app's midnight timer on the page's clock), after Saber makes Osprey an admin
// of 149, and after a reload. node scripts/handpass/n232/e/e-u33-3.mjs
import { world, signIn, signOut, users, pick, tap, sleep, say, row, dump, close, closeAll, noteNow } from './e-lib.mjs'
import { st, rowIn, panelPic, postOut, sgDay, vis } from './e-more.mjs'
say('e-u33-3 v1')
const T1 = sgDay(1)
const k = w => w.page.evaluate(() => { const r = document.querySelector('#page-admin .acc-row[data-person="kes9"]'); return { where: r ? (r.closest('#accArchList') ? 'archived' : r.closest('#accOutList') ? 'outgoing' : r.closest('[data-testid="acc-groups"]') ? 'people' : 'other') : 'gone', text: r?.textContent.replace(/\s+/g, ' ').trim() ?? null, head: document.querySelector('#page-admin .od-head h4')?.textContent.trim(), arch: document.querySelector('#accArchToggle')?.textContent.trim() ?? null } })
const w = await world({ phone: false, state: st('world'), clock: true })
const p = w.page
try {
  await signIn(w, 'ad9')
  const r = await postOut(w, 'Kestrel', 'delete', T1, 'U33-3b-sheet')
  await users(w); const a = await k(w); const p1 = await panelPic(w, 'U33-3b-before-midnight')
  await w.ctx.clock.runFor(13000)
  const ms = await p.evaluate(t => new Date(t).getTime() - Date.now(), T1 + 'T00:00:01+08:00'); await w.ctx.clock.fastForward(ms); await sleep(1200)
  const b = await k(w); const p2 = await panelPic(w, 'U33-3b-after-midnight')
  await signOut(w); await signIn(w, 'ad'); await pick(w, 149); await users(w)
  await tap(w, rowIn('osp9', 'people'), 700); await p.selectOption('#accEdRole', 'admin'); await tap(w, '#accEdSave', 900); const n = await noteNow(w); await sleep(1500)
  const c = await k(w); const p3 = await panelPic(w, 'U33-3b-after-osprey-admin')
  await p.reload(); await sleep(2500); if (await p.locator('#luser:visible').count()) await signIn(w, 'ad'); await pick(w, 149); await users(w)
  const d = await k(w)
  row('U33-3b', 'RECORD', { sheet: r.sheetText, delCard: r.delCard, beforeMidnight: a, afterMidnight: b, ospreyAdminNote: n, afterOspreyAdmin: c, afterReload: d }, ['U33-3b-sheet.png', p1, p2, p3])
} finally { dump('res-u33-3.json'); await close(w); await closeAll() }
