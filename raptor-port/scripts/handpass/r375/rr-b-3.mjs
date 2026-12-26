// rr-b-3 v1 (walker B) - W16 (tabs in front), W18 (panel / window over the row, --desk for desktop), W19, W20
// Run: --sc w16a|w16b|w18a|w18b|w18c|w19|w20 [--desk]
import * as L from './rr-b-lib.mjs'
const { sleep, say, shot, check, row } = L
console.log('rr-b-3 v1')
const SC = process.argv[process.argv.indexOf('--sc') + 1]
const DESKTOP = process.argv.includes('--desk')
const SZ = DESKTOP ? L.DESK : L.PHONE
const dv = DESKTOP ? 'd' : 'p'
const DAY = '2026-02-09', DAY2 = '2026-02-12'
const scrollTo = async (s, y) => { await s.page.evaluate(y => window.scrollTo(0, y), y); await sleep(500) }
const putRow = async (s, pid, iso, topY) => { const r = await L.rowPlace(s, pid, iso); await scrollTo(s, r.scrollY + r.rowTop - topY); return L.rowPlace(s, pid, iso) }
const short = r => ({ row: [r.rowTop, r.rowBottom], band: [r.bandTop, r.bandBottom], sy: r.scrollY, sx: r.scrollX, cell: r.col && [r.col.left, r.col.right, r.col.text] })
const atPoint = (s, x, y) => s.page.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); if (!e) return null; const d = n => `${n.tagName.toLowerCase()}${n.id ? '#' + n.id : ''}${n.dataset && n.dataset.testid ? '[' + n.dataset.testid + ']' : ''}.${String(n.className || '').split(' ').slice(0, 2).join('.')}`; const r = e.getBoundingClientRect(); return { el: d(e), up: e.parentElement ? d(e.parentElement) : null, box: [Math.round(r.top), Math.round(r.bottom), Math.round(r.left), Math.round(r.right)], text: e.textContent.replace(/\s+/g, ' ').trim().slice(0, 40) } }, [x, y])
const fresh = async (tag, pick) => {
  L.lot(tag + '-' + dv, 'rr-b-3 v1')
  const s = await L.newRun(SZ)
  await L.signIn(s, 'ad'); await L.goTo(s, 'leavewar'); await sleep(1500)
  const ids = await L.rowIds(s)
  return { s, ids, pid: pick(ids) }
}
const VH = DESKTOP ? 691 : 874

if (SC === 'w16a' || SC === 'w16b') {
  const tab = SC === 'w16a' ? 'approvals' : 'balances'
  const { s, pid } = await fresh('w16-' + tab, ids => ids[ids.length - 1])
  await L.placeLL(s, pid, DAY, 'w16-01')
  await L.toTop(s)
  const b0 = await L.rowPlace(s, pid, DAY)
  await L.press(s, `[data-testid="lw-tab-${tab}"]`, `w16-02-${tab}`, 1200)
  const sy0 = await s.page.evaluate(() => Math.round(scrollY))
  say('in front:', tab, 'scrollY', sy0)
  const m = await L.tapMeasure(s, '#undoBtn', `w16-03-undo-on-${tab}`, null, null, 1500)
  const sy1 = await s.page.evaluate(() => Math.round(scrollY))
  const tabNow = await s.page.evaluate(() => [...document.querySelectorAll('[data-testid^="lw-tab-"]')].filter(e => /on|active|sel/i.test(e.className) || e.getAttribute('aria-selected') === 'true' || e.getAttribute('aria-current')).map(e => e.dataset.testid))
  const gridDrawn = await s.page.evaluate(pid => { const r = document.querySelector(`#page-leavewar [data-testid="row-${pid}"]`); return !!r && r.getBoundingClientRect().height > 0 }, pid)
  say('after Undo on', tab, 'scrollY', sy1, 'active tabs', tabNow, 'grid row drawn', gridDrawn, 'note', m.c1.noteText)
  await sleep(800)
  await L.press(s, '[data-testid="lw-tab-grid"]', `w16-04-back-to-grid`, 1500)
  const r = await L.rowPlace(s, pid, DAY)
  say('grid after return', short(r), 'before', short(b0))
  row(`W16-${tab} / F${tab === 'approvals' ? 34 : 35}, A28 ${dv}: ${tab} in front, Undo, then Grid`, 'RECORD', { sy_before_undo: sy0, sy_after_undo: sy1, tabsActive: tabNow, undoNote: m.c1.noteText, grid_row_before: short(b0), grid_row_after_return: short(r), inViewAfterReturn: r.inView, cellText: r.col && r.col.text }, [...m.pics])
  // then later: press Redo on the grid, record
  const m2 = await L.tapMeasure(s, '#redoBtn', 'w16-05-redo-on-grid', pid, DAY, 1400)
  row(`W16-${tab} later Redo on the grid`, 'RECORD', short(m2.r1), m2.pics)
  await L.finish()
}

if (SC && SC.startsWith('w18')) {
  const v = SC.slice(3)
  const { s, ids, pid } = await fresh('w18' + v, ids => ids[ids.length - 1])
  await L.placeLL(s, pid, DAY, 'w18-01')
  // row near the foot (a row below the window's middle)
  let b = await putRow(s, pid, DAY, VH - (DESKTOP ? 120 : 175))
  say('row positioned', short(b))
  if (v === 'a') {
    await L.press(s, `[data-testid="head-${DAY}"]`, 'w18-02-daypanel', 1000)
    say('day panel opened')
  } else if (v === 'b') {
    await L.tapCell(s, pid, DAY2, 'w18-02-bidwin')
    await sleep(600)
  } else {
    // the window is on the TOP man; Undo's man is far down
    await L.toTop(s)
    await L.tapCell(s, ids[0], DAY2, 'w18-02-bidwin-top')
    await sleep(600)
  }
  const pre = await L.rowPlace(s, pid, DAY)
  const preAt = pre.drawn && pre.rowTop > 0 && pre.rowTop < VH ? await atPoint(s, pre.col.left + 8, pre.rowTop + 8) : null
  say('before Undo', short(pre), 'what is at his row:', JSON.stringify(preAt))
  const ud = await L.boxOf(s, '#undoBtn')
  const udTop = ud ? await atPoint(s, ud.x + ud.w / 2, ud.y + ud.h / 2) : null
  say('Undo button drawn', !!ud, 'what is at the Undo button:', JSON.stringify(udTop))
  let m = await L.tapMeasure(s, '#undoBtn', 'w18-03-undo', pid, DAY, 1500)
  let first = null
  if (m.r1.col && /LL/.test(m.r1.col.text) || (m.r1.col && v !== 'a' && !m.r1.inView)) {
    // the first press only closed the window (or did nothing): press Undo again, as a person would
    first = { after: short(m.r1), cell: m.r1.col && m.r1.col.text }
    say('first Undo press changed nothing; cell still', first.cell, '- pressing Undo again')
    m = await L.tapMeasure(s, '#undoBtn', 'w18-04-undo-again', pid, DAY, 1500)
  }
  const r = m.r1
  const at = r.drawn && r.rowTop >= 0 && r.rowTop < VH ? await atPoint(s, r.col.left + 8, Math.min(VH - 2, r.rowTop + 8)) : null
  const page = await L.curPage(s)
  const atMid = r.drawn ? await atPoint(s, r.col.left + 8, Math.min(VH - 2, Math.round((r.rowTop + r.rowBottom) / 2))) : null
  row(`W18${v} / ${v === 'a' ? 'A25, F38' : v === 'b' ? 'A26, F37' : 'A26, F11'} ${dv}: ${v === 'a' ? 'day panel' : v === 'b' ? 'bid window on his own other day' : 'bid window on the top man'} left open, then Undo`, 'RECORD', { page, firstPress: first, before: short(pre), preAt, undoDrawn: !!ud, after: short(r), inView: r.inView, atRowMiddle: atMid, atRowTop: at, note: m.c1.note, noteText: m.c1.noteText }, m.pics)
  await L.finish()
}

if (SC === 'w19') {
  const { s, ids, pid } = await fresh('w19', ids => ids[ids.length - 1])
  await L.placeLL(s, pid, DAY, 'w19-01')
  await L.toTop(s)
  // an in-page frame sampler: topbar and the pinned date row each frame, from the tap on
  await s.page.evaluate(() => {
    window.__fr = []; const t0 = performance.now(); let on = true
    const head = () => [...document.querySelectorAll('#page-leavewar tbody.mxhead')].find(el => !el.closest('.mxfixed'))
    const tick = () => { if (!on) return; const tb = document.querySelector('.topbar').getBoundingClientRect(); const h = head(); const hr = h ? h.getBoundingClientRect() : null
      const hv = hr ? document.elementFromPoint(200, Math.round(Math.max(hr.top, tb.bottom) + 6)) : null
      window.__fr.push([Math.round(performance.now() - t0), Math.round(scrollY), Math.round(tb.top), Math.round(tb.bottom), hr ? Math.round(hr.top) : null, hr ? Math.round(hr.bottom) : null, hv ? (hv.closest('tbody.mxhead') ? 'head' : (hv.className || hv.tagName)).toString().slice(0, 20) : null]); requestAnimationFrame(tick) }
    window.__frStop = () => { on = false }; requestAnimationFrame(tick)
  })
  const b = await L.boxOf(s, '#undoBtn'); const x = b.x + b.w / 2, y = b.y + b.h / 2
  const tTap = Date.now()
  if (s.phone) await s.page.touchscreen.tap(x, y); else await s.page.mouse.click(x, y)
  const fastPath = `${process.argv[process.argv.indexOf('--out') + 1]}/w19-${dv}/qq-0.png`
  await s.page.screenshot({ path: fastPath, scale: 'css' })
  const tShot = Date.now() - tTap
  await sleep(1300)
  await s.page.evaluate(() => window.__frStop())
  const fr = await s.page.evaluate(() => window.__fr)
  const sysSeen = [...new Set(fr.map(f => f[1]))]
  say('FRAMES', JSON.stringify(fr)); say('frames', fr.length, 'scrollY values', sysSeen.slice(0, 20), 'first', fr[0], 'last', fr[fr.length - 1])
  const bad = fr.filter(f => f[2] !== 0 || (f[6] && f[6] !== 'head' && f[1] > 0 && f[4] !== null && false))
  const headSeen = fr.filter(f => f[6] !== 'head').slice(0, 6)
  await shot(s, 'w19-02-settled')
  const r = await L.rowPlace(s, pid, DAY)
  say('screenshot ms after tap', tShot, 'topbar tops seen', [...new Set(fr.map(f => f[2]))], 'point under bar not the pinned head in', headSeen.length, 'frames', JSON.stringify(headSeen))
  row('W19 / F43 ' + dv + ': pinned dates and top bar after the move (frame sampler + picture ' + tShot + 'ms after the tap)', (new Set(fr.map(f => f[2]))).size === 1 && headSeen.length === 0 ? 'PASS' : 'FAIL', { frames: fr.length, shotMs: tShot, topbarTops: [...new Set(fr.map(f => f[2]))], notHeadFrames: headSeen, row: short(r) }, ['w19-' + dv + '/qq-0.png'])
  // flick to the page's very foot and back once
  await s.page.evaluate(() => window.scrollTo({ top: 99999, behavior: 'smooth' })); await sleep(300)
  await shot(s, 'w19-03-flick-down-mid')
  await sleep(1200); await shot(s, 'w19-04-foot')
  const foot = await L.covers(s); const footHead = await atPoint(s, 200, 60)
  await s.page.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' })); await sleep(300)
  await shot(s, 'w19-05-flick-back-mid')
  await sleep(1300); await shot(s, 'w19-06-back-top')
  const back = await L.covers(s); const backHead = await atPoint(s, 200, 70)
  row('W19 / F43 ' + dv + ': page flicked to its foot and back (programmatic smooth scroll; a finger flick is not possible in the test WebKit)', 'RECORD', { foot_topbar: foot.topbar, foot_sy: foot.sy, at_y60_foot: footHead, back_topbar: back.topbar, back_sy: back.sy, at_y70_back: backHead }, [])
  await L.finish()
}

if (SC === 'w20') {
  const { s, ids } = await fresh('w20', ids => null)
  const n = ids.length
  const men = [ids[0], ids[n - 1], ids[Math.floor(n / 2)], ids[1], ids[n - 2]]
  const days = ['2026-02-09', '2026-02-10', '2026-02-11', '2026-02-12', '2026-02-13']
  for (let i = 0; i < 5; i++) { await L.placeLL(s, men[i], days[i], `w20-p${i}`); say('placed', i, men[i], days[i], await L.cellText(s, men[i], days[i])) }
  await L.toTop(s)
  const sx = (await L.rowPlace(s, men[0], days[0])).scrollX
  const tapFast = async sel => { const b = await L.boxOf(s, sel); const x = b.x + b.w / 2, y = b.y + b.h / 2; if (s.phone) await s.page.touchscreen.tap(x, y); else await s.page.mouse.click(x, y) }
  const N0 = []; for (let i = 0; i < 5; i++) N0.push(await L.cellText(s, men[i], days[i]))
  await sleep(2500)
  for (let i = 0; i < 5; i++) { await tapFast('#undoBtn'); await sleep(220) }
  await shot(s, 'w20-10-after-5-undos-0'); await sleep(1500); await shot(s, 'w20-11-after-5-undos')
  const cells = []; for (let i = 0; i < 5; i++) cells.push(await L.cellText(s, men[i], days[i]))
  const r = await L.rowPlace(s, men[0], days[0])
  const ub = await s.page.evaluate(() => ({ undo: document.querySelector('#undoBtn')?.disabled, redo: document.querySelector('#redoBtn')?.disabled }))
  say('after 5 undos', cells, 'target man 0', short(r), ub)
  const okU = cells.every(c => !/LL/.test(c || '')) && r.inView
  row('W20a / A27, F45 ' + dv + ': five fast Undos (220 ms apart), men top, foot, middle, 2nd, 2nd-last', okU ? 'PASS' : 'FAIL', { cells, firstManRow: short(r), buttons: ub, blankMonths: null }, ['w20-' + dv + '/*w20-11-after-5-undos.png'])
  for (let i = 0; i < 5; i++) { await tapFast('#redoBtn'); await sleep(220) }
  await shot(s, 'w20-20-after-5-redos-0'); await sleep(1500); await shot(s, 'w20-21-after-5-redos')
  const cells2 = []; for (let i = 0; i < 5; i++) cells2.push(await L.cellText(s, men[i], days[i]))
  const r2 = await L.rowPlace(s, men[4], days[4])
  const ub2 = await s.page.evaluate(() => ({ undo: document.querySelector('#undoBtn')?.disabled, redo: document.querySelector('#redoBtn')?.disabled }))
  say('after 5 redos', cells2, 'last man', short(r2), ub2)
  row('W20b / A27, F45 ' + dv + ': five fast Redos', cells2.every(c => /LL/.test(c || '')) && r2.inView ? 'PASS' : 'FAIL', { cells: cells2, lastManRow: short(r2), buttons: ub2 }, [])
  await L.finish()
}
