/* [PLAN-BANNER-IN-USE] D3175 walk, walker W2 — the follow-up reads of the D1536 run (desktop 1536 only):
   K  the keyboard after Enter on Load (where the focus goes; Tab order from there; Enter on Discard / Keep);
   WL the board's Live Checks list scrolled with the armed banner up — a raw picture, nothing scrolled back by the picture;
   V  View-only Sched after a board load: the issued AL2's Traffic read in its own window;
   U  Unpublish on a day with only an Original (its confirm step, if any) — never confirmed. */
const LAB = 'D1536'
process.env.ALW_URL ||= 'http://localhost:4197/'
process.env.ALW_OUT ||= 'docs/img/handpass/2026-12-04-banner-row/W2/D1536-fix'
const SCR = 'C:/Users/User/AppData/Local/Temp/claude/s/698995723786/scratchpad/w2'
process.env.TFB_LOG = `${SCR}/fix.log`
process.env.TFB_RES = `${SCR}/fix.jsonl`
const fs = await import('node:fs')
fs.rmSync(process.env.ALW_OUT, { recursive: true, force: true }); fs.mkdirSync(process.env.ALW_OUT, { recursive: true })
for (const f of [process.env.TFB_LOG, process.env.TFB_RES]) fs.rmSync(f, { force: true })
const W = await import('./brw2-lib.mjs')
const { T, L, log, res, pic, bar, brief, wc, armedState, click, WEEK, BOARD } = W
console.log('brw2-fix v1')
const { b, p } = await L.world('D')
p.size = 'D'; p.lab = LAB; p._scen = 'zz-tap'
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)
const step = async (id, fn) => { try { return await fn() } catch (e) { res(p, id, 'BLOCKED', 'step threw', String(e.message || e).split('\n').slice(0, 3).join(' | ')); try { await pic(p, id + '-blocked') } catch {} return null } }
await L.signIn(p, 'ad', 'a'); await L.go(p, 'editsched')
log('fixture', await T.fixtureAL2(p, 0))
log('tue', await T.setTraffic(p, 1, 0, ['TUE ORIG']), (await L.publishDay(p, 1)).st)

const ring = () => p.evaluate(() => { const e = document.activeElement; if (!e) return null; const cs = getComputedStyle(e); return { tag: e.tagName, t: (e.textContent || '').trim().slice(0, 30), attr: e.hasAttribute('data-golive') ? 'back' : e.hasAttribute('data-restcancel') ? 'keep' : e.hasAttribute('data-restore') ? 'load' : e.tagName + '.' + String(e.className).split(' ')[0], inBar: !!e.closest('.dprev-bar'), outline: cs.outlineStyle + ' ' + cs.outlineWidth + ' ' + cs.outlineColor, fv: e.matches(':focus-visible') } })

/* K — the keyboard, after Enter on Load */
await step('K', async () => {
  const root = WEEK(0)
  const w0 = await wc(p, 0)
  await T.lookAt(p, 0, 'AL2')
  const t = await p.locator(root + ' .dprev-bar .dprev-txt').first().boundingBox()
  await p.mouse.click(t.x + t.width / 2, t.y + t.height / 2); await p.waitForTimeout(200)
  const seq = []
  const key = async (k, name) => { await p.keyboard.press(k); await p.waitForTimeout(350); const r = await ring(); seq.push(`${k}→${r.attr}${r.inBar ? '' : '(outside bar)'}`); const q = name ? await pic(p, 'k-' + name, [root + ' .dprev-bar'], 10) : null; return { r, q } }
  const a = await key('Tab', 'tab-load')
  const bEnter = await key('Enter', 'enter-arms')
  const armed = await armedState(p, root)
  const c = await key('Tab', 'tab-1-after-arm')
  const d = await key('Tab', 'tab-2-after-arm')
  const e = await key('Tab', 'tab-3-after-arm')
  res(p, 'K-focus-after-arm', bEnter.r.inBar ? 'PASS' : 'FAIL', 'Enter on "Load onto working copy" arms it — where the keyboard focus is left, and where the next Tabs go', { focusAfterEnter: bEnter.r, armed, seq }, [a.q, bEnter.q, c.q, d.q, e.q])
  /* reach Keep editing by keys and press it */
  for (let i = 0; i < 6; i++) { const r = await ring(); if (r.attr === 'keep') break; await p.keyboard.press('Shift+Tab'); await p.waitForTimeout(250) }
  const onKeep = await ring(); const qk = await pic(p, 'k-on-keep', [root + ' .dprev-bar'], 10)
  await p.keyboard.press('Enter'); await p.waitForTimeout(500)
  const afterKeep = await armedState(p, root); const fk = await ring(); const qk2 = await pic(p, 'k-after-keep', [root + ' .dprev-bar'], 10)
  const w1 = await wc(p, 0)
  res(p, 'K-keep', onKeep.attr === 'keep' && afterKeep.bar && !afterKeep.keep && afterKeep.load === 'Load onto working copy' && same(w0, w1) ? 'PASS' : 'FAIL', 'Enter on Keep editing only disarms (look open, nothing discarded); where focus is left', { onKeep, afterKeep, focusAfter: fk, wcSame: same(w0, w1) }, [qk, qk2])
  /* the 760-wide ring, armed */
  await p.setViewportSize({ width: 760, height: 864 }); await p.waitForTimeout(400)
  await click(p, root + ' .dprev-bar [data-restore]')
  const tb = await p.locator(root + ' .dprev-bar .dprev-txt').first().boundingBox()
  await p.mouse.click(tb.x + 4, tb.y + 4); await p.waitForTimeout(200)
  const r1 = await key('Tab', '760-tab-1'), r2 = await key('Tab', '760-tab-2'), r3 = await key('Shift+Tab', '760-shift-tab')
  const m = await bar(p, root)
  res(p, 'K-760', [r1, r2, r3].every(x => x.r.fv && x.r.inBar) ? 'PASS' : 'FAIL', 'armed at 760 wide: Tab / Shift+Tab rings on each button', { seq: seq.slice(-3), m: brief(m) }, [r1.q, r2.q, r3.q])
  await click(p, root + ' .dprev-bar [data-restcancel]')
  await p.setViewportSize({ width: 1536, height: 864 }); await p.waitForTimeout(400)
  /* another day's look beside it, then back */
  const l1 = await T.lookAt(p, 1, 'Original')
  const both = await p.evaluate(() => [...document.querySelectorAll('#eWeek .dprev-bar')].filter(e => e.getBoundingClientRect().width > 0).map(e => ({ day: e.closest('section.day').getAttribute('data-day'), back: e.querySelector('[data-golive]').getAttribute('data-golive'), load: e.querySelector('[data-restore]') && e.querySelector('[data-restore]').getAttribute('data-restore'), text: e.innerText.replace(/\s+/g, ' ').slice(0, 60) })))
  const qb = await pic(p, 'k-two-days', [WEEK(0) + ' .dprev-bar', WEEK(1) + ' .dprev-bar'])
  /* Enter on Tuesday's Load (nothing waiting there) must not touch Monday */
  await p.locator(WEEK(1) + ' .dprev-bar [data-restore]').focus(); await p.keyboard.press('Enter'); await p.waitForTimeout(600)
  const after = await p.evaluate(() => [...document.querySelectorAll('#eWeek .dprev-bar')].filter(e => e.getBoundingClientRect().width > 0).map(e => e.closest('section.day').getAttribute('data-day') + ':' + e.innerText.replace(/\s+/g, ' ').slice(0, 40)))
  const w2 = await wc(p, 0)
  const own = both.length === 2 && both.every(x => x.day === x.back && x.day === x.load)
  res(p, 'K-own-day', own && after.length === 1 && after[0].startsWith('0:') && same(w0, w2) ? 'PASS' : 'FAIL', 'Tuesday\'s look beside Monday\'s: each banner its own day; Enter on Tuesday\'s Load leaves Monday\'s look and edit alone', { lookTue: l1, both, after, mondaySame: same(w0, w2) }, qb)
  await T.backLive(p, 0)
})

/* WL — the board's warning list scrolled under an armed banner, pictured raw */
await step('WL', async () => {
  await L.openBoard(p, 0)
  await T.lookAt(p, 0, 'AL2'); await click(p, BOARD + ' .dprev-bar [data-restore]')
  const rd = () => p.evaluate(() => {
    const vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 }
    const B = [...document.querySelectorAll('#schedBoard .dprev-bar')].find(vis), W = document.querySelector('#schedBoard .sb-warn')
    const R = e => { if (!e) return null; const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round) }
    return { bar: R(B), barInWarn: !!(W && B && W.contains(B)), warn: R(W), warnScroll: W ? [W.scrollTop, W.scrollHeight, W.clientHeight] : null, barPos: B ? getComputedStyle(B).position : null, firstIssue: (() => { const i = [...(W ? W.querySelectorAll('*') : [])].find(e => vis(e) && /Conflict/.test(e.textContent) && e.children.length < 3); return i ? R(i).concat([i.textContent.slice(0, 30)]) : null })() }
  })
  const s0 = await rd()
  const q0 = await p.screenshot({ path: `${process.env.ALW_OUT}/D1536-wl-0-before.png`, clip: { x: 1180, y: 60, width: 356, height: 500 } })
  const wb = await p.locator('#schedBoard .sb-warn').boundingBox()
  await p.mouse.move(wb.x + wb.width / 2, wb.y + wb.height - 40); await p.mouse.wheel(0, 200); await p.waitForTimeout(500)
  const s1 = await rd()
  await p.screenshot({ path: `${process.env.ALW_OUT}/D1536-wl-1-scrolled.png`, clip: { x: 1180, y: 60, width: 356, height: 500 } })
  await p.mouse.wheel(0, 2000); await p.waitForTimeout(500)
  const s2 = await rd()
  await p.screenshot({ path: `${process.env.ALW_OUT}/D1536-wl-2-scrolled-end.png`, clip: { x: 1180, y: 60, width: 356, height: 500 } })
  res(p, 'WL', 'NOTE', 'Live Checks list scrolled (wheel) with the armed banner up — raw pictures; where the banner goes', { before: s0, scrolled: s1, end: s2 }, ['D1536-wl-0-before.png', 'D1536-wl-1-scrolled.png', 'D1536-wl-2-scrolled-end.png'])
  await p.mouse.wheel(0, -3000); await p.waitForTimeout(400)
  /* confirm the load on the board, then View-only Sched */
  await click(p, BOARD + ' .dprev-bar [data-restore]')
  const st = await armedState(p, BOARD); const w = await wc(p, 0)
  log('board confirmed', st, w)
  await L.closeBoard(p)
})

/* V — View-only Sched shows AL2 as issued: its Traffic window read */
await step('V', async () => {
  await L.go(p, 'viewsched')
  const sel = T.dayAir(0, 0, 'v')
  const n = await p.locator(sel).filter({ visible: true }).count()
  const a = n ? await T.openAir(p, sel) : { open: false, why: 'no Traffic button on View-only for Monday wave 1' }
  const q = await pic(p, 'v-traffic', ['#airpop'])
  const v = await p.evaluate(() => { const d = document.querySelector('#vWeek section.day[data-day="0"]'); const S = window.SCHED; return { head: d ? d.querySelector('.day-head').innerText.replace(/\s+/g, ' ') : null, als: (S.als || []).filter(a => +a.di === 0).map(a => +a.seq) } })
  res(p, 'V', a.open && (a.lines || []).join(' ').includes('AL2 ONE') && same(v.als, [1, 2]) ? 'PASS' : 'FAIL', 'View-only Sched after the load: issued AL2, Traffic reads AL2 ONE, no new amendment', { air: a, v }, q)
  await T.closeAir(p)
  await L.go(p, 'editsched')
})

/* U — Unpublish on Tuesday (Original only): its confirm step, never confirmed */
await step('U', async () => {
  await L.weekDay(p, 1)
  const btns = () => p.evaluate(() => [...document.querySelectorAll('#eWeek section.day[data-day="1"] button')].filter(e => e.getBoundingClientRect().width > 0 && /publish|withdraw|confirm|keep|cancel/i.test(e.textContent)).map(e => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return { t: e.textContent.trim(), box: [r.left, r.top, r.width, r.height].map(Math.round), bg: cs.backgroundColor, fs: cs.fontSize, pad: cs.padding } }))
  const b0 = await btns(); const s0 = await wc(p, 1)
  const q0 = await pic(p, 'u-before', ['#eWeek [data-unpub="1"]'], 60)
  await click(p, '#eWeek [data-unpub="1"]')
  const b1 = await btns(); const s1 = await wc(p, 1); const orig = await p.evaluate(() => !!(window.SCHED.orig || {})[1])
  const q1 = await pic(p, 'u-after-one-press', [WEEK(1) + ' .day-head'], 40)
  res(p, 'U', 'NOTE', 'Unpublish pressed once on a day issued as Original only: what it shows (amber confirm?) and whether it acted', { before: b0, after: b1, origStill: orig, s0, s1, note: await L.note(p) }, [q0, q1])
})
log('errors', p.errs)
await b.close()
