// rb-wb2 v1 — WB2: grade list open, Grades window open, red tag, each left and returned to (Saber)
import * as L from './rb-lib.mjs'
const { A, TT, sleep, say, press, shot, shown, row } = L
console.log('rb-wb2 v1')
const vis = (s, sel) => s.page.evaluate(sel => [...document.querySelectorAll(sel)].filter(e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && getComputedStyle(e).visibility !== 'hidden' }).length, sel)
const rows = s => s.page.evaluate(() => [...document.querySelectorAll('[data-testid^="bal-row-"]')].filter(r => r.getBoundingClientRect().width > 1).map(r => r.dataset.testid.slice(8)))
const gradeOf = (s, pid) => s.page.evaluate(pid => document.querySelector(`[data-testid="bal-grade-${pid}"]`)?.getAttribute('aria-label') ?? null, pid)
const listAt = s => s.page.evaluate(() => { const l = [...document.querySelectorAll('[data-testid="bal-grade-list"]')].find(e => e.getBoundingClientRect().width > 1); if (!l) return null; const r = l.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), onTop: (() => { const h = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return !!h && l.contains(h) })() } })
const backdrop = s => s.page.evaluate(() => { const bs = [...document.querySelectorAll('.sheet-backdrop, .backdrop, [class*="backdrop"], [data-testid*="backdrop"]')].filter(e => e.getBoundingClientRect().width > 50 && getComputedStyle(e).display !== 'none' && getComputedStyle(e).visibility !== 'hidden'); return bs.map(e => (e.className || e.dataset.testid) + ':' + getComputedStyle(e).opacity).slice(0, 3) })
const gradesWin = s => s.page.evaluate(() => [...document.querySelectorAll('[role="dialog"]')].filter(e => e.getBoundingClientRect().width > 50).map(e => e.textContent.replace(/\s+/g, ' ').trim().slice(0, 80)))

for (const size of [{ ...A.DESK }, A.PHONE]) {
  const d = size.touch ? 'p' : 'd'
  A.lot(`wb2-${d}`, 'rb-wb2 v1'); const s = await L.newRun(size)
  await A.signIn(s, 'ad'); await L.toBal(s, `${d}-wb2-00-bal`)
  const rs = await rows(s); say('  rows', rs.length, rs.slice(0, 4))
  // scroll the list first so the anchor row moves
  await s.page.evaluate(() => { const sc = document.querySelector('[data-testid="bal-scroll"]'); if (sc) sc.scrollTop = 150; window.scrollBy(0, 0) }); await sleep(400)
  const target = rs[2]; const other = rs[3]
  const g0 = await gradeOf(s, target), go0 = await gradeOf(s, other)
  // (b) open the grade list on a row, leave with it open
  await press(s, TT(`bal-grade-${target}`), `${d}-wb2-01-listopen`, 600)
  const l0 = await listAt(s)
  await L.goTo(s, 'help'); await sleep(500)
  const awayList = await vis(s, '[data-testid="bal-grade-list"]'); const leak = await L.leakOver(s)
  await shot(s, `${d}-wb2-02-help`)
  await L.goTo(s, 'leavewar'); await sleep(1200)
  const l1 = await listAt(s); const shownList = await vis(s, '[data-testid="bal-grade-list"]')
  await shot(s, `${d}-wb2-03-back`)
  say('  grade list', JSON.stringify({ l0, awayList, leak, l1, shownList }))
  // a pick writes the right man
  if (!shownList) await press(s, TT(`bal-grade-${target}`), `${d}-wb2-04-reopen`, 600)
  const opt = await s.page.evaluate(() => { const o = [...document.querySelectorAll('[data-testid^="bal-grade-opt-"]')].filter(e => e.getBoundingClientRect().width > 1 && e.dataset.testid !== 'bal-grade-opt-none' && e.getAttribute('aria-checked') !== 'true')[0]; if (o) { o.setAttribute('data-rbo', '1'); return o.textContent.trim() } return null })
  if (opt) await press(s, '[data-rbo="1"]', `${d}-wb2-05-picked`, 800)
  const g1 = await gradeOf(s, target), go1 = await gradeOf(s, other)
  row(`${d}-WB2b grade list left open`, 'RECORD', { gradeBefore: g0, otherBefore: go0, listWhenOpen: l0, listCountWhileAway: awayList, leakOverHelp: leak, listOnReturn: l1, listsDrawnOnReturn: shownList, picked: opt, targetAfter: g1, otherAfter: go1, writesRightMan: g1 !== g0 && go1 === go0 })
  // (c) Grades window
  await press(s, TT('bal-grades'), `${d}-wb2-06-gradeswin`, 800)
  const w0 = await gradesWin(s), b0 = await backdrop(s)
  const burger = s.phone ? '#burger' : '#topnav a[data-page="help"]'
  let reach = null
  try { await L.goTo(s, 'help'); await sleep(700); reach = await s.page.evaluate(() => window.CURPAGE) } catch (e) { reach = 'ERR ' + String(e).slice(0, 80) }
  const wAway = await gradesWin(s); const bAway = await backdrop(s)
  await shot(s, `${d}-wb2-07-after-leave-try`)
  let backPage = null
  if (reach !== 'help') { await s.page.keyboard.press('Escape'); await sleep(500); await L.goTo(s, 'help'); await sleep(600) }
  await L.goTo(s, 'leavewar'); await sleep(1300)
  const wBack = await gradesWin(s), bBack = await backdrop(s)
  await shot(s, `${d}-wb2-08-back-grades`)
  row(`${d}-WB2c Grades window left open`, 'RECORD', { windowOpen: w0, backdropOpen: b0, reachedHelpWithItOpen: reach, windowWhileAway: wAway, backdropWhileAway: bAway, windowOnReturn: wBack, backdropOnReturn: bBack })
  if (wBack.length) { await s.page.keyboard.press('Escape'); await sleep(400) }
  // (d) red tag: empty a box and Enter
  const pid = await L.pidOf(s, 'Reaper'); const sel = TT(`bal-LVE-${pid}`)
  if (!pid) { const q = rs[0]; say('  no Reaper') }
  await s.page.evaluate(([sel]) => { const e = document.querySelector(sel); e.scrollIntoView({ block: 'center' }); e.focus() }, [sel]); await sleep(300)
  await s.page.keyboard.press('Control+A'); await s.page.keyboard.press('Delete'); await s.page.keyboard.press('Enter'); await sleep(600)
  const errSel = TT(`bal-LVE-${pid}-err`)
  const tag0 = await val_(s, errSel); await shot(s, `${d}-wb2-09-redtag`)
  await L.goTo(s, 'help'); await sleep(500)
  const tagAway = await val_(s, errSel)
  await L.goTo(s, 'leavewar'); await sleep(1300)
  const tagBack = await val_(s, errSel); await shot(s, `${d}-wb2-10-back-tag`)
  // tap away, tap the box afresh, type
  await s.page.evaluate(() => document.activeElement && document.activeElement.blur && document.activeElement.blur())
  await s.page.evaluate(sel => { const e = document.querySelector(sel); e.scrollIntoView({ block: 'center' }); e.focus() }, sel); await sleep(300)
  await s.page.keyboard.press('Control+A'); await s.page.keyboard.type('7', { delay: 40 }); await s.page.keyboard.press('Enter'); await sleep(700)
  const fin = await s.page.evaluate(([sel, e]) => ({ box: document.querySelector(sel)?.value, err: document.querySelector(e)?.textContent ?? null }), [sel, errSel])
  await shot(s, `${d}-wb2-11-typed-again`)
  row(`${d}-WB2d red tag left up`, 'RECORD', { tagWhenSet: tag0, tagWhileAway: tagAway, tagOnReturn: tagBack, afterTappingBoxAndTyping7: fin })
}
async function val_(s, sel) { return s.page.evaluate(sel => { const e = document.querySelector(sel); return e ? { text: e.textContent.trim(), drawn: e.getBoundingClientRect().width > 1 } : null }, sel) }
await A.finish()
