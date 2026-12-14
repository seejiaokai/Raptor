// rw-u31-7bell - U31 step 7 again (desktop) with Kestrel's bell opened by its own button (#notifyBell) after midnight:
// Saber posts Hunter out of 142, Overseas Sqn, from T+1; Kestrel on 149 opens Hunter's block row, picks View; midnight
// (the page clock run forward, the app's timer); the row, the note, the block, then the bell's lines. RECORD.
import * as E from './e-lib.mjs'
import * as M from './e-more.mjs'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
const T1 = M.sgDay(1)
const st = JSON.parse(readFileSync(resolve(E.TMP, 'world.json'), 'utf8'))
const w = await E.world({ phone: false, state: st, clock: true }); const p = w.page
try {
  await E.signIn(w, 'ad'); const po = await M.postOut(w, 'Hunter', 'overseas', T1); await E.signOut(w)
  await E.signIn(w, 'ad9'); await E.users(w); await p.evaluate(() => scrollTo(0, 0))
  await p.evaluate(() => { window.__notes = []; setInterval(() => { const t = document.getElementById('toastEl'); if (t && t.style.opacity !== '0' && getComputedStyle(t).opacity !== '0') { const s = t.textContent.replace(/\s+/g, ' ').trim(); if (s && window.__notes.at(-1) !== s) window.__notes.push(s) } }, 50) })
  await E.tap(w, M.rowIn(E.PID.ad2, 'oth'), 700); await E.tap(w, E.lineBtn(149, 'view'), 300)
  const bell0 = await p.evaluate(() => document.querySelector('#notifyBell')?.className ?? null)
  await w.ctx.clock.runFor(13000); await p.evaluate(() => { window.__notes = [] })
  const other = await w.ctx.newPage(); await other.goto('about:blank'); await other.bringToFront(); await E.sleep(300)
  const ms = await p.evaluate(t => new Date(t).getTime() - Date.now(), T1 + 'T00:00:01+08:00')
  await w.ctx.clock.fastForward(Math.max(1000, ms)); await w.ctx.clock.runFor(1500); await p.bringToFront(); await other.close(); await w.ctx.clock.runFor(2500); await E.sleep(800)
  const notes = await p.evaluate(() => window.__notes); const o = await E.openRow(w); const g = await M.groups(w)
  const folds = await p.evaluate(() => [...document.querySelectorAll('#page-admin [data-fold]')].map(b => b.textContent.trim()))
  await E.tap(w, '#notifyBell', 900)
  const lines = await p.evaluate(() => [...document.querySelectorAll('[data-testid="bell-list"] *')].filter(e => e.getBoundingClientRect().height > 1 && !e.children.length).map(e => e.textContent.replace(/\s+/g, ' ').trim()).filter(Boolean).slice(0, 30))
  await p.screenshot({ path: resolve(E.OUT, 'U31-7-bell-open.png') })
  E.row('U31-7 again, the bell opened by its button', /Hunter’s row changed while it was open/.test(notes.join(' ')) && !o && !g.oth?.rows.some(r => r.pid === E.PID.ad2) && folds.some(f => /142 · 60 people/.test(f)) ? 'PASS' : 'FAIL', { posted: po.line, notes, open: o?.pid ?? null, block: g.oth?.words, named: g.oth?.rows.map(r => r.name), folds, bellBefore: bell0, bellLines: lines, errs: w.errs }, ['U31-7-bell-open.png'])
} finally { await E.close(w); await E.closeAll() }
