// g2-e v1 (walker G2, chat 435) — rows G2-26 .. G2-34 (reduced motion, 125%, hidden page, pick dates, New marks, windows, 2TAB, widths, plain-user round)
import * as G from './g2-lib.mjs'
const { sleep, say, shot, check, row } = G
console.log('g2-e v1')
const phone = process.argv.includes('--phone')
const only = (process.argv.find(a => a.startsWith('--part=')) || '').slice(7)
const d = phone ? 'p' : 'd'
const SIZE = phone ? G.PHONE : G.DESK14
G.lot(`e-${d}${only ? '-' + only : ''}`, 'g2-e v1')
const want = k => !only || only === k
const part = async (k, f) => { if (!want(k)) return; try { await f() } catch (e) { row(`${d}-${k} script stopped`, 'NOT WALKED', { error: String(e).slice(0, 300) }) } }
const noteNow = async s => (await G.apprNote(s)).find(n => n.id === 'appr-note')
const toast = s => s.page.evaluate(() => { const t = document.getElementById('toastEl'); if (!t) return null; const r = t.getBoundingClientRect(); return r.width > 1 && getComputedStyle(t).opacity !== '0' ? t.textContent.trim() : null })
const ringed = s => s.page.evaluate(() => [...document.querySelectorAll('[data-testid^="appr-line-"].lw-ring')].map(e => e.dataset.testid))
const aaText = s => s.page.evaluate(() => document.querySelector('[data-testid="appr-approve-all"]')?.textContent.trim() ?? null)

/* ---- G2-26 reduced motion and 125% */
await part('26', async () => {
  /* reduced motion: slide recorded */
  const s = await G.start(SIZE)
  await s.page.emulateMedia({ reducedMotion: 'reduce' })
  await sleep(300)
  const ls = await G.lines(s)
  await G.recStart(s); await sleep(200); await G.tap(s, ls[2].a, `${d}-26-rm`, 0); await sleep(900)
  const fr = await G.recStop(s); const sm = G.summarize(fr)
  check(`${d}-G2-26 reduced motion: no slide (lines jump), guard still 0.6 s`, sm.slideLen === null || sm.slideLen <= 20, { sm: { slideFrom: sm.slideFrom, slideTo: sm.slideTo, slideLen: sm.slideLen, tDrop: sm.tDrop, maxDt: sm.maxDt } })
  await sleep(700)
  const l2 = await G.lines(s); const c0 = await G.counts(s)
  await G.tap(s, l2[0].a, null, 0); await sleep(150); const l3 = await G.lines(s); await G.tap(s, l3[0].a, null, 0); await sleep(500)
  const c1 = await G.counts(s)
  check(`${d}-G2-26 reduced motion: a second tap 0.15 s after a decision is still guarded`, c1.nlines === c0.nlines - 1, { c0, c1 })
  /* 125% real window, neighbouring heights (desktop only) */
  if (!phone) {
    for (const h of [691 * 1.25, 600 * 1.25, 780 * 1.25]) {
      const s2 = await G.start({ eng: 'chromium', w: 1536, h: Math.round(h), scale: 1, touch: false }, { dz: 1.25 })
      const vp = await G.vp(s2); const dpr = await s2.page.evaluate(() => devicePixelRatio)
      await G.scrollTo(s2, 'foot'); await sleep(300)
      const lsx = await G.lines(s2); const last = lsx[lsx.length - 1]
      const w0 = await s2.page.evaluate(() => Math.round(scrollY))
      await G.tap(s2, last.a, `${d}-26-d125-${Math.round(h)}`, 0); await sleep(800)
      await G.scrollTo(s2, 'foot'); await sleep(250)
      const nt = await noteNow(s2); const l4 = await G.lines(s2); const nl = l4[l4.length - 1]
      const hit = nl ? await G.atPoint(s2, ...G.center(nl.a)) : null
      const wheel = await s2.page.evaluate(() => { const e = document.querySelector('[data-testid="appr-scroll"]'); return e ? { top: e.scrollTop, h: e.scrollHeight, c: e.clientHeight } : null })
      /* the wheel at the foot: does the page behind move? */
      await s2.page.mouse.move(vp[0] / 2, vp[1] / 2); await s2.page.mouse.wheel(0, 600); await sleep(400)
      const w1 = await s2.page.evaluate(() => Math.round(scrollY)); const wheel2 = await s2.page.evaluate(() => document.querySelector('[data-testid="appr-scroll"]')?.scrollTop)
      await s2.page.mouse.wheel(0, -2000); await sleep(400); const w2 = await s2.page.evaluate(() => Math.round(scrollY))
      check(`${d}-G2-26 at 125% (viewport ${vp.join('x')}, dpr ${dpr}): note clear of the last line, the wheel stays in the list`, dpr === 1.25 && nl && nt && nl.a.y + nl.a.h <= nt.y && /appr-approve/.test(hit || '') && w1 === w0 && w2 === w0, { vp, dpr, noteTop: nt && nt.y, lastBottom: nl && nl.a.y + nl.a.h, hit, wheel, wheelAfter: wheel2, winY: [w0, w1, w2] })
      await shot(s2, `${d}-26-d125b-${Math.round(h)}`)
    }
  }
  row(`${d}-G2-26 nothing slides on Back; slide only on lines that moved; decisions mid-list`, 'RECORD', { note: 'the slide numbers are in G2-01 (about 0.2 s); Back not recorded for slide in this run' })
})

/* ---- G2-27 the page hidden and shown again */
await part('27', async () => {
  const s = await G.start(SIZE)
  await G.press(s, G.sel('appr-m-2026-01'), null, 500)
  const ls = await G.lines(s)
  const static_ = ls.find(l => /8 Jan/.test(l.dates))
  await G.tap(s, ls[1].a, null, 900)      // a decision: a note is up
  const bx = await G.boxOf(s, G.sel('appr-approve-all')); await G.tap(s, bx, null, 300)   // Approve all armed
  const armed = await aaText(s); const nt = await noteNow(s)
  row(`${d}-G2-27 setup: note up and Approve all armed`, 'RECORD', { armed, note: nt && nt.text })
  /* Inputs: file HL for Static 8 Jan (replaces his waiting bid) */
  await G.go?.(s, 'inputs') ?? 0
  if (phone) { await G.goTo(s, 'inputs') }
  await sleep(700)
  const ok = await G.fileInput(s, '2026-01-08', 'wolf', 'HL')
  say('  fileInput notes', ok)
  await sleep(7000)
  await shot(s, `${d}-27-inputs`)
  await G.goTo(s, 'leavewar'); await sleep(1500)
  const onAppr = await G.shown(s, G.sel('approvals-page'))
  if (!onAppr) await G.openAppr(s, `${d}-27-open`)
  const l2 = await G.lines(s); const n2 = await noteNow(s); const chipsState = await s.page.evaluate(() => [...document.querySelectorAll('[data-testid^="appr-m-"]')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.dataset.testid.replace('appr-m-2026-', '') + (/dim/.test(e.className) ? '(dim)' : '') + (e.getAttribute('aria-pressed') === 'true' ? '(on)' : '')).join(' '))
  const filter = await s.page.evaluate(() => [...document.querySelectorAll('[data-testid="appr-all"], [data-testid^="appr-m-"]')].filter(e => e.getAttribute('aria-pressed') === 'true').map(e => e.dataset.testid))
  row(`${d}-G2-27 back on Approvals: list, button, note, filter`, 'RECORD', { onAppr, staticListed: l2.some(l => /8 Jan/.test(l.dates)), staticWasListed: !!static_, button: await aaText(s), note: n2 && n2.text, filter, chips: chipsState, lines: l2.map(l => l.dates) })
  check(`${d}-G2-27 Static's bid (replaced by his filed leave) is no longer listed, Approve all not armed, no stale note`, !l2.some(l => /8 Jan/.test(l.dates)) && /^Approve all/.test((await aaText(s)) || '') && !n2, { button: await aaText(s), note: n2 && n2.text })
  await shot(s, `${d}-27-back`)
})

/* ---- G2-28 a decision while Pick dates is open */
await part('28', async () => {
  const s = await G.start(SIZE)
  await G.press(s, G.sel('appr-pick'), `${d}-28-open`, 700)
  const open = await s.page.evaluate(() => [...document.querySelectorAll('body *')].filter(e => /^(Mon|Tue|Wed)$/.test(e.textContent.trim()) && e.children.length === 0 && e.getBoundingClientRect().width > 1).length)
  const ls = await G.lines(s); const c0 = await G.counts(s)
  const last = ls[Math.min(ls.length - 1, 6)]; const [x, y] = G.center(last.a)
  const hit0 = await G.atPoint(s, x, y)
  if (phone) {
    row(`${d}-G2-28 press outside on a decision button under the open calendar`, 'NOT WALKED', { why: 'WebKit cannot hold a scripted finger; the desktop run held the mouse', calendarWeekdayCells: open })
  } else {
    await s.page.mouse.move(x, y); await s.page.mouse.down(); await sleep(1200); await s.page.mouse.up(); await sleep(600)
    const c1 = await G.counts(s); const pickOpen = await G.boxOf(s, '[class*="rp"], [data-testid*="range"], [role="dialog"]')
    row(`${d}-G2-28 press outside on the line under the calendar, hold 1.2 s, lift`, 'RECORD', { calendarWeekdayCells: open, hitBefore: hit0, c0, c1, decided: c0.nlines - c1.nlines })
    await shot(s, `${d}-28-after`)
    await sleep(800)
    const ls2 = await G.lines(s); const c2 = await G.counts(s)
    await G.tap(s, ls2[0].a, null, 900); const c3 = await G.counts(s)
    row(`${d}-G2-28 the next real press works`, c3.nlines === c2.nlines - 1 ? 'PASS' : 'FAIL', { c2, c3 })
  }
})

/* ---- G2-29 New marks */
await part('29', async () => {
  const s = await G.start(SIZE)
  const n0 = await s.page.evaluate(() => document.querySelector('[data-testid="appr-new"]')?.textContent.trim())
  await G.signOut(s); await G.signIn(s, 'us'); await G.goTo(s, 'leavewar'); await sleep(1500)
  const pid = await G.gridPid(s, 'Ranger')
  await G.press(s, G.sel('month-FEB'), null, 900)
  await G.tapCell(s, pid, '2026-02-18', null)
  await G.press(s, G.sel('bid-LL'), `${d}-29-ranger-bid`, 1100)
  if (await G.shown(s, G.sel('bid-cancel'))) await G.press(s, G.sel('bid-cancel'), null, 600)
  const rc = await G.cellText(s, pid, '2026-02-18')
  await G.signOut(s); await G.signIn(s, 'ad'); await G.goTo(s, 'leavewar'); await sleep(1500)
  await G.openAppr(s, `${d}-29-saber`)
  const n1 = await s.page.evaluate(() => document.querySelector('[data-testid="appr-new"]')?.textContent.trim()); const c1 = await G.counts(s)
  row(`${d}-G2-29 S's New mark before / after Ranger's bid (bid cell reads ${rc})`, 'RECORD', { before: n0, after: n1, counts: c1 })
  await G.press(s, G.sel('appr-new'), `${d}-29-new`, 700)
  const ln = await G.lines(s); row(`${d}-G2-29 New shows`, 'RECORD', { lines: ln.map(l => l.id + '|' + l.dates) })
  if (ln.length) {
    const L0 = ln[0]; await G.tap(s, L0.a, null, 900)
    const u = (await G.apprNote(s)).find(n => n.id === 'appr-note-undo'); if (u) { await sleep(300); await G.tap(s, u, null, 900) }
    const cn = await s.page.evaluate(() => document.querySelector('[data-testid="appr-new"]')?.textContent.trim()); const cc = await G.counts(s)
    row(`${d}-G2-29 after decide + note Undo: New count, list`, 'RECORD', { new: cn, counts: cc, lines: (await G.lines(s)).map(l => l.dates) })
    await G.openGrid(s, null); await G.openAppr(s, null)
    row(`${d}-G2-29 after the grid and back`, 'RECORD', { new: await s.page.evaluate(() => document.querySelector('[data-testid="appr-new"]')?.textContent.trim()), counts: await G.counts(s) })
  }
})

/* ---- G2-30 windows over a filtered Approvals */
await part('30', async () => {
  const s = await G.start(SIZE)
  await G.press(s, G.sel('appr-m-2026-02'), null, 600)
  await G.scrollTo(s, 40)
  const base = await G.counts(s)
  const wins = [['My leave', G.sel('my-leave')], ['OIL tracker', G.sel('oil-tracker')], ['settings', G.sel('settings-open')]]
  for (const [nm, sel] of wins) {
    const ls = await G.lines(s); if (ls.length > 2) await G.tap(s, ls[0].a, null, 700)
    await G.press(s, sel, `${d}-30-${nm.replace(/\W/g, '')}`, 900)
    const nt = await noteNow(s); const topWin = await s.page.evaluate(() => { const e = [...document.querySelectorAll('.floatwin, [role="dialog"], .win, [class*="window"]')].filter(x => x.getBoundingClientRect().width > 1); return e.map(x => x.className.toString().slice(0, 40)) })
    await s.page.keyboard.press('Escape'); await sleep(500)
    const after = await G.counts(s); const filt = await s.page.evaluate(() => [...document.querySelectorAll('[data-testid^="appr-m-"]')].filter(e => e.getAttribute('aria-pressed') === 'true').map(e => e.dataset.testid))
    row(`${d}-G2-30 ${nm} opened over a filtered Approvals, closed by Escape`, 'RECORD', { noteWhileOpen: nt && nt.text, windows: topWin, after, filter: filt, base })
    if (await G.shown(s, G.sel('approvals-page')) === false) await G.openAppr(s)
  }
  await G.bellOpen(s, `${d}-30-bell`); const nt = await noteNow(s); await G.bellClose(s); await sleep(300)
  row(`${d}-G2-30 bell over the filtered list`, 'RECORD', { noteWhileOpen: nt && nt.text, after: await G.counts(s) })
  row(`${d}-G2-30 person window, Events, bidding dates, period/squadron controls, typed-work Undo question`, 'NOT WALKED', { why: 'not driven in this run (time)' })
})

/* ---- G2-31/32 two tabs */
await part('31', async () => {
  const s = await G.start(SIZE)
  const t2 = await G.win(s.p)
  await G.signIn(t2, 'ad'); await G.goTo(t2, 'leavewar'); await sleep(1500); await G.openAppr(t2)
  const a0 = await G.counts(t2); const ls = await G.lines(s)
  await G.tap(s, ls[0].a, null, 900)
  await sleep(2500)
  const a1 = await G.counts(t2)
  row(`${d}-G2-31/32 [2TAB] does tab 1's decision reach tab 2 without a reload`, a1.nlines === a0.nlines ? 'RECORD' : 'RECORD', { tab2Before: a0, tab2After: a1, reached: a1.nlines !== a0.nlines })
  if (a1.nlines === a0.nlines) {
    row(`${d}-G2-31 Approve all changed by another admin`, 'NOT WALKED', { why: 'an edit in tab 1 did not reach tab 2 without a reload; carried by m4list.test.tsx "Approve all forgets its first tap after another admin\'s %s" and e2e "D4062 20 Approve all twice only arms, an arrival and withdrawal disarm for good"' })
    row(`${d}-G2-32 what an armed Approve all covers`, 'NOT WALKED', { why: 'same: no live sync between tabs; carried by m4list "Approve all forgets its first tap…"; the remark, till and file cases are a GAP' })
  }
})

/* ---- G2-33 widths */
await part('33', async () => {
  const sizes = phone
    ? [['402', { eng: 'webkit', w: 402, h: 874, scale: 3, touch: true }], ['360', { eng: 'webkit', w: 360, h: 780, scale: 3, touch: true }]]
    : [['1440x900', G.DESK14], ['800', { eng: 'chromium', w: 800, h: 700, scale: 1, touch: false }], ['1536', { eng: 'chromium', w: 1536, h: 864, scale: 1, touch: false }], ['2560', { eng: 'chromium', w: 2560, h: 1300, scale: 1, touch: false }]]
  for (const [nm, size] of sizes) {
    const s = await G.start(size)
    const m = await s.page.evaluate(() => {
      const root = document.querySelector('[data-testid="approvals-page"]'); const rr = root.getBoundingClientRect()
      const heads = [...root.querySelectorAll('*')].filter(e => e.children.length === 0 && /^(NAME|KIND|DATES|DAYS|LVE BAL|LOWEST AVAIL|PLACED)$/.test(e.textContent.trim()) && e.getBoundingClientRect().width > 1).map(e => ({ t: e.textContent.trim(), x: Math.round(e.getBoundingClientRect().left) }))
      const lines = [...root.querySelectorAll('[data-testid^="appr-line-"]')].filter(e => e.getBoundingClientRect().height > 1)
      const cols = ['appr-who', 'appr-box', 'appr-dates', 'appr-days', 'appr-bal', 'appr-avail', 'appr-placed']
      const xs = cols.map(c => { const v = lines.map(l => { const e = l.querySelector('.' + c) || l.querySelector('[data-testid="' + c + '"]'); return e ? Math.round(e.getBoundingClientRect().left) : null }); return { c, min: Math.min(...v.filter(x => x !== null)), max: Math.max(...v.filter(x => x !== null)) } })
      const btnH = [...root.querySelectorAll('[data-testid="appr-approve"], [data-testid="appr-refuse"]')].filter(e => e.getBoundingClientRect().height > 1).map(e => Math.round(e.getBoundingClientRect().height))
      return { vw: innerWidth, vh: innerHeight, docW: document.documentElement.scrollWidth, bodyScrollX: Math.round(scrollX), headX: heads, colX: xs, btnHeights: [...new Set(btnH)], spill: Math.max(...lines.map(l => Math.round(l.scrollWidth - l.clientWidth))), rootRight: Math.round(rr.right) }
    })
    const aligned = m.colX.every(c => c.max - c.min <= 1)
    check(`${d}-G2-33 ${nm}: no spill, one button height, columns align down the list`, m.docW <= m.vw + 1 && m.btnHeights.length === 1 && aligned && m.spill <= 1, m)
    await shot(s, `${d}-33-${nm}`)
    await G.scrollTo(s, 'foot'); await sleep(300); await shot(s, `${d}-33-${nm}-foot`)
  }
  row(`${d}-G2-33 pinch, tab switches, keyboard and wheel at both edges, Balances`, 'NOT WALKED', { why: 'the width, spill, alignment and button-height measure only; wheel/keys at both edges were walked at 125% in G2-26' })
})

/* ---- G2-34 plain-user round */
await part('34', async () => {
  const s = await G.start(SIZE, { tabApprovals: false })
  const layers = () => s.page.evaluate(() => ({ page: window.CURPAGE, approvals: !!document.querySelector('[data-testid="approvals-page"]') && document.querySelector('[data-testid="approvals-page"]').getBoundingClientRect().width > 1, slim: !!document.querySelector('[data-testid="appr-slim"]') && document.querySelector('[data-testid="appr-slim"]').getBoundingClientRect().width > 1, wins: [...document.querySelectorAll('.floatwin')].filter(x => x.getBoundingClientRect().width > 1).length, bell: !!document.querySelector('[data-testid="bell-list"]') && document.querySelector('[data-testid="bell-list"]').getBoundingClientRect().height > 1 }))
  await G.openAppr(s, `${d}-34-open`)
  row(`${d}-G2-34 Approvals from the tab`, 'RECORD', await layers())
  const ls = await G.lines(s); await G.tap(s, ls[0].a, `${d}-34-decide`, 900)
  await sleep(700); const u = (await G.apprNote(s)).find(n => n.id === 'appr-note-undo'); await G.tap(s, u, `${d}-34-undo`, 900)
  row(`${d}-G2-34 decide then Undo`, 'RECORD', { counts: await G.counts(s), toast: await toast(s) })
  await G.press(s, G.sel('appr-m-2026-02'), null, 500); await G.press(s, G.sel('appr-all'), null, 500)
  /* Pick dates: open and cancel by Escape, then by a tap outside */
  await G.press(s, G.sel('appr-pick'), `${d}-34-pick`, 600)
  await s.page.keyboard.press('Escape'); await sleep(400)
  const afterEsc = await G.counts(s)
  await G.press(s, G.sel('appr-pick'), null, 600)
  await G.pressAt(s, 20, (await G.vp(s))[1] - 30); await sleep(500)
  const open2 = await s.page.evaluate(() => [...document.querySelectorAll('body *')].filter(e => /^(Mon|Tue|Wed)$/.test(e.textContent.trim()) && e.children.length === 0 && e.getBoundingClientRect().width > 1).length)
  row(`${d}-G2-34 Pick dates closed by Escape and by a tap outside`, 'RECORD', { afterEscape: afterEsc, calendarCellsStillShown: open2, counts: await G.counts(s) })
  /* dates -> grid -> Back, slim bar's X */
  const l2 = await G.lines(s); await G.tap(s, l2[0].d, `${d}-34-grid`, 1300)
  const lg = await layers()
  await G.press(s, G.sel('appr-back'), `${d}-34-back`, 900)
  const lb = await layers()
  await G.tap(s, (await G.lines(s))[0].d, null, 1300)
  await G.press(s, G.sel('appr-slim-x'), `${d}-34-x`, 900)
  const lx = await layers()
  row(`${d}-G2-34 dates -> grid -> Back, then dates -> grid -> slim bar X`, 'RECORD', { onGrid: lg, afterBack: lb, afterX: lx })
  await G.bellOpen(s, `${d}-34-bell`); const bl = await layers(); await G.bellClose(s)
  await G.press(s, G.sel('my-leave'), `${d}-34-myleave`, 800); const ml = await layers(); await s.page.keyboard.press('Escape'); await sleep(400)
  await G.press(s, G.sel('lw-tab-balances'), `${d}-34-balances`, 900); const bal = await layers()
  await G.openAppr(s)
  await G.goTo(s, 'inputs'); await sleep(900); const inp = await layers(); await G.goTo(s, 'leavewar'); await sleep(1200)
  row(`${d}-G2-34 bell, My leave, Balances, Inputs page: layers`, 'RECORD', { bell: bl, myLeave: ml, balances: bal, inputs: inp })
  await shot(s, `${d}-34-end`)
})
await G.finish()
