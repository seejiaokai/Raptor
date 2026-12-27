// q-u48 - U48 on the phone (WebKit): the page hidden and shown again, by every road. Set-up: the base world, the test
// browser's clock installed (running) for steps 4-5. Signed in: Kestrel on 149. node scripts/handpass/n232/q/q-u48.mjs
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { world, signIn, signOut, users, go, adminCat, openBurger, tap, sleep, say, FACT, lay, layShort, close, closeAll, TMP, shot, folder, row, dump, postOut, vis, TT, nrm, GH, curPage, navPages } from './q-lib.mjs'
import { midnight, T1 } from './q-day.mjs'
say('q-u48 v1')
folder('U48')
const w = await world({ phone: true, state: JSON.parse(readFileSync(resolve(TMP, 'world.json'), 'utf8')), clock: Date.now() })
const p = w.page
const short = L => layShort({ items: L.items.filter(i => !(i.k === 'ROW' && i.g === 'PEO')) })
/* the Admin road back: the menu's Admin; the picture taken the moment the page answers, before any settle */
async function adminBack(tag) {
  await openBurger(w)
  await p.locator('#drawerNav a[data-page="admin"]').tap()
  let first = await shot(w, tag + '-first-frame')
  let L0 = await lay(w)
  await sleep(600)
  const landing = (await p.locator('#page-admin').innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 120)
  if (!(await p.locator('#accTop:visible').count())) {
    await p.locator('#page-admin button.adm-cat').filter({ hasText: /^\s*Users/ }).first().tap()
    first = await shot(w, tag + '-users-first-frame'); L0 = await lay(w); L0.landing = landing
    await sleep(1000)
  }
  const L = await lay(w)
  return { first, landing: L0.landing, firstPage: short(L0), settled: short(L), pic: await shot(w, tag + '-settled') }
}
import { undoPostOut } from './q-undo.mjs'
const undoPost = (cs, iso) => undoPostOut(w, cs, 'U48-undo-missing', iso)
async function undoPostOld(cs, iso) {
  await go(w, 'leavewar'); await sleep(1200)
  if (await vis(w, TT('lw-tab-grid')).count()) await tap(w, TT('lw-tab-grid'), 800)
  const pid = await p.evaluate(cs => { const r = [...document.querySelectorAll('[data-testid^="person-"]')].find(e => e.textContent.trim().startsWith(cs)); return r ? r.dataset.testid.replace('person-', '') : null }, cs)
  const cell = TT(`cell-${pid}-${iso}`)
  for (let i = 0; i < 3 && !(await vis(w, cell).count()); i++) { if (await vis(w, TT('month-JAN')).count()) await tap(w, TT('month-JAN'), 1200); else break }
  if (!(await vis(w, cell).count())) return 'no cell'
  await tap(w, cell, 800)
  if (!(await vis(w, TT('postout-undo')).count())) return 'no undo'
  await tap(w, TT('postout-undo'), 1000)
  return 'undone'
}
try {
  await signIn(w, 'ad9'); await users(w)
  // 1 post Raven out; back by the Admin entry
  const po = await postOut(w, 'Raven', 'overseas', '2026-12-20')
  const b1 = await adminBack('U48-1')
  row('U48 step 1 Raven posted on the Leave War; back by Admin', (/People · 9/.test(b1.firstPage) && /Outgoing · 1/.test(b1.firstPage)) ? 'PASS' : 'CHECK', { sheet: po.line, firstFrame: b1.firstPage, settled: b1.settled }, [b1.first, b1.pic])
  // 2 take the posting back on the Leave War; back by the browser's Back
  const u2 = await undoPost('Raven', '2026-12-20')
  const pg0 = await curPage(w)
  await p.goBack().catch(e => say('  back', String(e).slice(0, 80))); await sleep(1500)
  const pg1 = await curPage(w)
  const s2 = await shot(w, 'U48-2-after-back')
  let L = await lay(w)
  const url2 = p.url()
  const scr2 = (await p.locator('body').innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 160)
  row('U48 step 2 the posting taken back; the browser\'s Back', 'RECORD', { undo: u2, pageBefore: pg0, pageAfterBack: pg1, url: url2, screen: scr2, users: (await p.locator('#accTop:visible').count()) ? short(L) : 'Users not on screen' }, [s2])
  if (!/localhost:4784/.test(url2)) { await p.goto('http://localhost:4784/'); await sleep(1500) }
  if (await p.locator('#luser:visible').count()) { w.user = null; await signIn(w, 'ad9') }
  if (!(await p.locator('#accTop:visible').count())) await users(w)
  L = await lay(w); const s2b = await shot(w, 'U48-2-users')
  row('U48 step 2b Users after the posting was taken back', (!/Outgoing/.test(short(L)) && /People · 10/.test(short(L))) ? 'PASS' : 'FAIL', { page: short(L) }, [s2b])
  // 3 another Admin section and back; another top page and back - folds kept?
  await tap(w, GH.OTH, 500)
  const f0 = short(await lay(w))
  await adminCat(w, 'Squadrons'); await adminCat(w, 'Users')
  const f1 = short(await lay(w)); const s3a = await shot(w, 'U48-3-after-squadrons')
  await go(w, 'quals'); await sleep(800); await go(w, 'admin'); await sleep(800)
  if (!(await p.locator('#accTop:visible').count())) await adminCat(w, 'Users')
  const f2 = short(await lay(w)); const s3b = await shot(w, 'U48-3-after-quals')
  row('U48 step 3 another Admin section and back; another page and back', 'RECORD', { foldedBlockBefore: f0, afterSquadrons: f1, afterQuals: f2 }, [s3a, s3b])
  // 4 in the background past the app's idle time (a second tab in front; the clock fast-forwarded 31 minutes)
  const other = await w.ctx.newPage(); await other.goto('about:blank'); await other.bringToFront()
  await w.ctx.clock.fastForward('31:00'); await sleep(500)
  await p.bringToFront(); await other.close(); await w.ctx.clock.runFor(2000); await sleep(800)
  const signedOut = await p.locator('#luser:visible').count()
  const f4 = signedOut ? 'sign-in screen' : short(await lay(w))
  const s4 = await shot(w, 'U48-4-after-idle')
  row('U48 step 4 in the background 31 minutes (clock moved), back', 'RECORD', { page: f4, before: f2 }, [s4])
  if (signedOut) { w.user = null; await signIn(w, 'ad9'); await users(w) }
  // 5 a posting due T+1; Users hidden over midnight; the first frame on return
  const po5 = await postOut(w, 'Harrier', null, T1)
  await go(w, 'quals'); await sleep(600)
  await midnight(w)
  const b5 = await adminBack('U48-5')
  row('U48 step 5 Users hidden over midnight: the first frame on return', (!/Outgoing/.test(b5.firstPage) && /People · 10/.test(b5.firstPage)) ? 'PASS' : 'CHECK', { sheet: po5.line, firstFrame: b5.firstPage, settled: b5.settled }, [b5.first, b5.pic])
  // 6 sign out; Osprey
  await signOut(w); await signIn(w, 'us9')
  const pages = await navPages(w)
  const left = await p.evaluate(() => ({ top: !!document.getElementById('accTop'), folds: document.querySelectorAll('.od-ghead, [data-fold]').length }))
  const s6 = await shot(w, 'U48-6-osprey')
  row('U48 step 6 Osprey after the admin: nothing of the admin\'s page', (!pages.some(x => x.startsWith('admin')) && !left.top) ? 'PASS' : 'CHECK', { page: await curPage(w), pages, left }, [s6])
  say('ERRS', JSON.stringify(w.errs))
  dump('q-u48.json')
} finally { await close(w); await closeAll() }
