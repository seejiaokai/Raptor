// e-u31-7 - U31 step 7 again, to reproduce: Hunter's row open in 149's block (View picked, not saved) when Saber's posting
// of Hunter out of 142 (Overseas Sqn, from T+1) lands at midnight by the page's clock. Every note shown is logged from
// before the clock moves (a watcher that only reads); the bell opened by its own button and its lines read. Run twice:
// once with the app's midnight timer, once by the page's clock set and a press on the page's own Admin tab.
// node scripts/handpass/n232/e/e-u31-7.mjs
import { world, signIn, signOut, users, tap, sleep, say, FACT, row, dump, close, closeAll, openRow, noteNow, lineBtn, PID } from './e-lib.mjs'
import { st, groups, rowIn, panelPic, postOut, sgDay } from './e-more.mjs'
say('e-u31-7 v1')
const T1 = sgDay(1)
// (host, fix round 1: the note box may not exist yet when the watch starts — the first watcher saw nothing then; poll it
// by id every 50 ms instead, so a box made later is read too)
const watch = w => w.page.evaluate(() => { window.__notes = []; setInterval(() => { const t = document.getElementById('toastEl'); if (t && t.style.opacity === '1') { const s = t.textContent.replace(/\s+/g, ' ').trim(); if (window.__notes[window.__notes.length - 1] !== s) window.__notes.push(s) } }, 50) })
for (const road of ['timer', 'press']) {
  const w = await world({ phone: false, state: st('world'), clock: true })
  const p = w.page
  try {
    await signIn(w, 'ad'); const r = await postOut(w, 'Hunter', 'overseas', T1); await signOut(w)
    await signIn(w, 'ad9'); await users(w); await p.evaluate(() => scrollTo(0, 0))
    await tap(w, rowIn(PID.ad2, 'oth'), 700); await p.locator(lineBtn(149, 'view')).first().click(); await sleep(300)
    await w.ctx.clock.runFor(13000); await sleep(300); await watch(w)
    const o0 = await openRow(w)
    if (road === 'timer') { const ms = await p.evaluate(t => new Date(t).getTime() - Date.now(), T1 + 'T00:00:01+08:00'); await w.ctx.clock.fastForward(ms) }
    else { await w.ctx.clock.setSystemTime(new Date(T1 + 'T00:00:01+08:00')); await p.click('#topnav a[data-page="admin"]'); await sleep(300); await users(w) }
    await sleep(1200)
    const notes = await p.evaluate(() => window.__notes)
    const o = await openRow(w); const g = await groups(w)
    const pic = await panelPic(w, `U31-7-repro-${road}`)
    await p.locator('.bellbtn').first().click().catch(() => {}); await sleep(700)
    const bell = await p.evaluate(() => [...document.querySelectorAll('.bell-list .bl-line')].map(b => b.textContent.replace(/\s+/g, ' ').trim()))
    await p.screenshot({ path: `docs/img/handpass/2026-12-02-msq-s2-u5/e/U31-7-repro-${road}-bell.png` })
    row(`U31-7-${road}`, o0?.pid === PID.ad2 && !o && notes.some(n => /Hunter’s row changed while it was open/.test(n)) ? 'PASS' : 'FAIL', { posting: r.line, openBefore: o0?.pid, openAfter: o?.pid ?? null, notes, block: g.oth?.words, named: g.oth?.rows.map(x => x.name), bell }, [pic, `U31-7-repro-${road}-bell.png`])
  } finally { await close(w) }
}
dump('res-u31-7.json'); await closeAll()
