// fix round 1's probe (temporary): e-u31-7's timer road on the dev server at :4791, the page's judge logged
import { world, signIn, signOut, users, tap, sleep, say, PID, openRow, lineBtn, closeAll, close } from './e-lib.mjs'
import { st, groups, rowIn, postOut, sgDay } from './e-more.mjs'
const T1 = sgDay(1)
const road = process.argv[2] || 'timer'
const w = await world({ phone: false, state: st('world'), clock: true })
const p = w.page
try {
  await signIn(w, 'ad'); const r = await postOut(w, 'Hunter', 'overseas', T1); say('posting', JSON.stringify(r)); await signOut(w)
  await signIn(w, 'ad9'); await users(w); await p.evaluate(() => scrollTo(0, 0)); await sleep(1500); await p.screenshot({ path: 'D:/wt/a232-u5/raptor-port/.tmp/fix1/k.png', fullPage: true }); say('g0', JSON.stringify(await groups(w)))
  await tap(w, rowIn(PID.ad2, 'oth'), 700); await p.locator(lineBtn(149, 'view')).first().click(); await sleep(300)
  await w.ctx.clock.runFor(13000); await sleep(300)
  await p.evaluate(() => { globalThis.__T = []; setInterval(() => { const t = document.getElementById('toastEl'); if (t && t.style.opacity === '1' && globalThis.__T[globalThis.__T.length - 1] !== t.textContent) globalThis.__T.push(t.textContent) }, 20) }); await p.evaluate(() => { globalThis.__DBG = []; const t = document.getElementById('toastEl'); globalThis.__notes = []; if (t) new MutationObserver(() => { if (t.style.opacity === '1') globalThis.__notes.push(t.textContent) }).observe(t, { attributes: true, childList: true, subtree: true, characterData: true }) })
  say('toastEl before midnight', await p.evaluate(() => !!document.getElementById('toastEl')))
  const o0 = await openRow(w)
  if (road === 'timer') { const ms = await p.evaluate(t => new Date(t).getTime() - Date.now(), T1 + 'T00:00:01+08:00'); await w.ctx.clock.fastForward(ms) }
  else { await w.ctx.clock.setSystemTime(new Date(T1 + 'T00:00:01+08:00')); await p.click('#topnav a[data-page="admin"]'); await sleep(300); await users(w) }
  await sleep(600)
  await p.screenshot({ path: `D:/wt/a232-u5/raptor-port/.tmp/fix1/U31-7-${road}-note.png` })
  await sleep(900)
  const dbg = await p.evaluate(() => globalThis.__DBG)
  const notes = await p.evaluate(() => globalThis.__T)
  say('walker watcher saw', JSON.stringify(await p.evaluate(() => globalThis.__notes)))
  const o = await openRow(w); const g = await groups(w)
  say('openBefore', o0?.pid, 'openAfter', o?.pid ?? null, 'notes', JSON.stringify(notes), 'block', g.oth?.words)
  for (const d of dbg) say('DBG', d)
} finally { await close(w); await closeAll() }
