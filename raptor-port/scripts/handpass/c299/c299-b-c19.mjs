// c299-b-c19 v1 (Walker B) — C19 every place the colour shows at once after Save; C20 the board's bell; C25 the bell from every page.
// D then P, each a fresh world. Run from raptor-port/: node scripts/handpass/c299/c299-b-c19.mjs --out docs/img/handpass/2026-12-05-msq-s3-bl2/b
import * as W from './c299-b-lib2.mjs'
const sizes = [['D', W.DESK], ['P', W.PHONE]]
for (const [tag, size] of sizes) {
  W.lot('c19-' + tag, 'v1')
  const { s } = await W.world(size)
  await W.accountLines(s)
  // Saber's own doors never ring Saber's bell (his bell stays empty): the reader of the lines is Kestrel (149's admin, Plan of 142 and 150)
  await W.signOut(s); await W.signIn(s, 'ad9')
  // C19 — Saber: all three on, see the lines at the starting colours first
  await W.bellOpen(s, `c19${tag}-bell-start`)
  await W.showSet(s, { '142': true, '149': true, '150': true }); await W.sleep(400)
  const b0 = await W.bellRead(s)
  await W.shot(s, `c19${tag}-bell-all-on`, '[data-testid="bell-list"]')
  W.row(`C19-${tag}-start`, 'RECORD', W.bellColours(b0))
  await W.bellClose(s)
  await W.display(s)
  await W.saveColour(s, 142, 280, null, `c19${tag}-save142`)
  const rc1 = await W.rowColours(s); const pv1 = await W.pvRead(s)
  await W.shot(s, `c19${tag}-display-after-142`)
  W.row(`C19-${tag}-after142-display`, 'RECORD', { rows: rc1, pv: pv1 })
  // real bell at once, no reload
  await W.bellOpen(s, `c19${tag}-bell-after142`)
  const b1 = await W.bellRead(s)
  const l142 = b1 && b1.lines.filter(l => l.num && l.num.t === '142')
  const okBell = !!(l142 && l142.length && l142.every(l => l.num.color === rc1['142'].text))
  const aft = b1 && b1.lines.filter(l => l.after && l.after.t === '142')
  const okAfter = !!(aft && aft.length && aft.every(l => l.after.color === rc1['142'].text))
  const prevNum = pv1 && pv1.lines.filter(l => l.num && l.num[0] === '142')
  const okPv = !!(prevNum && prevNum.length && prevNum.every(l => l.num[1] === rc1['142'].text))
  W.check(`C19-${tag}-142-purple-everywhere`, okBell && okPv && (aft.length ? okAfter : true), { rowText: rc1['142'].text, bell142: l142 && l142.map(l => l.num.color), bellAfter: aft && aft.map(l => l.after.color), preview142: prevNum && prevNum.map(l => l.num[1]), show: b1 && b1.show.find(x => x.t === '142') }, [`c19${tag}-bell-after142-list.png`])
  W.row(`C19-${tag}-unread-dot-blue`, b1.lines.every(l => !l.unread || !l.dot || l.dot.bg === W.ACCENT_DOT) ? 'PASS' : 'FAIL', { dots: b1.lines.map(l => [l.unread, l.dot && l.dot.bg]) })
  await W.bellClose(s)
  // 149 a second colour, 150 too: the leading 149 box takes the 149 colour
  await W.saveColour(s, 149, 170, null, `c19${tag}-save149`)
  await W.saveColour(s, 150, 20, null, `c19${tag}-save150`)
  const rc2 = await W.rowColours(s); const pv2 = await W.pvRead(s)
  await W.shot(s, `c19${tag}-display-all-saved`)
  await W.bellOpen(s, `c19${tag}-bell-all-saved`)
  const b2 = await W.bellRead(s)
  const bySqn = n => b2.lines.filter(l => l.num && l.num.t === n).map(l => l.num.color)
  W.check(`C19-${tag}-each-squadron-its-colour`, ['142', '149', '150'].every(n => bySqn(n).every(c => c === rc2[n].text)) && bySqn('149').length > 0, { rows: rc2, bell: { 142: bySqn('142'), 149: bySqn('149'), 150: bySqn('150') }, after: b2.lines.filter(l => l.after).map(l => [l.words.slice(0, 40), l.after.t, l.after.color]), show: b2.show.map(x => [x.t, x.on, x.color]), previewLines: pv2.lines.map(l => [l.w.slice(0, 40), l.num, l.after]) }, [`c19${tag}-bell-all-saved-list.png`])
  W.row(`C19-${tag}-read-line-keeps-colour`, 'RECORD', { note: 'see next' })
  // a line read: tap one line (it opens Admin -> Users or its page) then reopen bell: read line's number colour
  const un = b2.lines.find(l => l.unread && l.num)
  await W.bellClose(s)
  // C20 — the board's bell
  await W.go(s, 'editsched').catch(() => {})
  const hasBoard = await W.shown(s, '#boardBtn, [data-testid="board-open"], #openBoard, button[title*="Board"], button[aria-label*="Board"]')
  const boardSel = await s.page.evaluate(() => { const c = [...document.querySelectorAll('#eWeek [data-sbday]')].find(b => b.getBoundingClientRect().width > 1); if (!c) return null; c.setAttribute('data-c299b-board', '1'); return 'sbday ' + c.dataset.sbday })
  W.row(`C20-${tag}-board-button`, boardSel ? 'RECORD' : 'NOT WALKED', { found: boardSel, page: await W.curPage(s) })
  if (boardSel) {
    await W.press(s, '[data-c299b-board="1"]', `c20${tag}-board-open`, 1500)
    const bsel = await W.bellSel(s)
    W.row(`C20-${tag}-board-bell`, 'RECORD', { bell: bsel })
    if (bsel === '#sbBell') {
      await W.press(s, '#sbBell', `c20${tag}-board-bell-open`, 600)
      const bb = await W.bellRead(s)
      const ok = !!bb && ['142', '149', '150'].every(n => bb.lines.filter(l => l.num && l.num.t === n).every(l => l.num.color === rc2[n].text))
      W.check(`C20-${tag}-board-bell-colours`, ok, W.bellColours(bb), [`c20${tag}-board-bell-open.png`])
      // switch a Show button, open a line
      await W.showPress(s, 150, `c20${tag}-board-show150`)
      const bb2 = await W.bellRead(s)
      W.row(`C20-${tag}-board-show-toggled`, 'RECORD', { show: bb2.show.map(x => [x.t, x.on, x.color]), lines: bb2.lines.length, boardStill: await W.shown(s, '#schedBoard') })
      await W.showPress(s, 150)
      await W.bellClose(s)
      W.row(`C20-${tag}-board-after-close`, 'RECORD', { boardShown: await W.shown(s, '#schedBoard'), where: await W.where(s) })
      if (await W.shown(s, '#sbDone, [data-testid="board-done"]')) await W.press(s, '#sbDone, [data-testid="board-done"]', `c20${tag}-board-done`, 800)
      else { const d = await s.page.evaluate(() => { const c = [...document.querySelectorAll('#schedBoard button')].find(b => /Done/.test(b.textContent)); if (!c) return false; c.setAttribute('data-c299b-done', '1'); return true }); if (d) await W.press(s, '[data-c299b-done="1"]', `c20${tag}-board-done`, 800) }
    }
  }
  // C25 — the bell from every page (Saber, then Hunter for a second look)
  const pages = ['viewsched', 'editsched', 'inputs', 'quals', 'logic', 'leavewar', 'tracker', 'help', 'admin']
  const navNames = await s.page.evaluate(() => [...document.querySelectorAll('#topnav a[data-page], #drawerNav a[data-page]')].map(a => a.dataset.page))
  W.row(`C25-${tag}-pages-offered`, 'RECORD', { navNames: [...new Set(navNames)] })
  const seen = {}
  for (const pg of [...new Set(navNames)]) {
    await W.go(s, pg); await W.sleep(1200)
    if (pg === 'admin') { /* Admin's own page may carry the bell */ }
    const opened = await W.bellOpen(s, `c25${tag}-${pg}`)
    const bb = await W.bellRead(s)
    if (bb) { seen[pg] = { lit: true, n142: bb.lines.filter(l => l.num && l.num.t === '142').map(l => l.num.color), n149: bb.lines.filter(l => l.num && l.num.t === '149').map(l => l.num.color), show: bb.show.map(x => [x.t, x.on, x.color]) } }
    else seen[pg] = { opened }
    await W.bellClose(s)
  }
  const good = Object.entries(seen).filter(([, v]) => v.show)
  W.check(`C25-${tag}-same-colours-every-page`, good.length >= 7 && good.every(([, v]) => v.n142.every(c => c === rc2['142'].text) && v.n149.every(c => c === rc2['149'].text) && v.show.filter(x => x[1]).every(x => x[2] === rc2[x[0]].text)), { rows: { 142: rc2['142'].text, 149: rc2['149'].text }, seen }, [])
  await W.finish().catch(() => {})
}
