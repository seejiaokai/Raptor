// c299-b-c35 v2 (Walker B) — C21 (one-squadron bell), C23 (a bug report's line), C24 (more / read lines), C35 (opening Display keeps the bell lit),
// C36 (Show off), C37 (Saber's 149 off from the start). D then P. Each in its own fresh world.
import * as W from './c299-b-lib2.mjs'
const sizes = [['D', W.DESK], ['P', W.PHONE]]
const nums = b => b ? b.lines.map(l => ({ w: l.words.slice(0, 60), un: l.unread, num: l.num && [l.num.t, l.num.color], after: l.after && [l.after.t, l.after.color], dot: l.dot && l.dot.bg })) : null
const showOf = b => b ? b.show.map(x => [x.t, x.on, x.color, x.bg]) : null
const fresh = async size => { const p = await W.profile({ size }); return W.win(p) }
for (const [tag, size] of sizes) {
  // ---------------- C21: a one-squadron bell
  W.lot('c35-c21-' + tag, 'v2')
  {
    const s = await fresh(size)
    await W.signIn(s, 'ad9')
    const n = await W.setAccess(s, 'Hunter', 149, 'plan', `c21${tag}-kestrel-gives`)
    W.row(`C21-${tag}-kestrel-gives-hunter-plan-149`, n ? 'RECORD' : 'NOT WALKED', { notes: n, where: await W.where(s) })
    await W.bellOpen(s, `c21${tag}-kestrel-bell`)
    const b = await W.bellRead(s); await W.shot(s, `c21${tag}-kestrel-bell-list`, '[data-testid="bell-list"]')
    W.row(`C21-${tag}-one-squadron-bell`, 'RECORD', { lines: nums(b), show: showOf(b), numberColumn: b && b.lines.some(l => l.num) })
    W.say("  lot end")
  }
  // ---------------- C23: a bug report's line (Osprey files; Saber reads with 149 off, then on)
  W.lot('c35-c23-' + tag, 'v2')
  {
    const s = await fresh(size)
    await W.signIn(s, 'us9')
    await W.go(s, 'help'); await W.sleep(800)
    const ok = await W.shown(s, '#bugText')
    if (ok) { await W.typeIn(s, '#bugText', 'walkB: the picture will not load'); await W.press(s, '#bugSend', `c23${tag}-osprey-sent`, 900) }
    W.row(`C23-${tag}-osprey-files`, ok ? 'RECORD' : 'NOT WALKED', { bugBox: ok, notes: await s.page.evaluate(() => (window.__a282notes || []).slice(-2)) })
    await W.signOut(s); await W.signIn(s, 'ad')
    // Saber saves a new 149 colour with 149 off under Show (his fresh state)
    await W.display(s)
    await W.saveColour(s, 149, 120, null, `c23${tag}-saber-save149`)
    await W.bellOpen(s, `c23${tag}-saber-bell-149-off`)
    const b1 = await W.bellRead(s); await W.shot(s, `c23${tag}-saber-bell-149-off-list`, '[data-testid="bell-list"]')
    W.row(`C23-${tag}-report-rings-saber-149-off`, 'RECORD', { lines: nums(b1), show: showOf(b1) })
    await W.showSet(s, { '149': true }); await W.sleep(400)
    const b2 = await W.bellRead(s); await W.shot(s, `c23${tag}-saber-bell-149-on-list`, '[data-testid="bell-list"]')
    const rc = await W.bellClose(s)
    W.row(`C23-${tag}-with-149-on`, 'RECORD', { lines: nums(b2), show: showOf(b2) })
    await W.go(s, 'help'); await W.sleep(900)
    const hl = await s.page.evaluate(() => [...document.querySelectorAll('#bugList .bl-sqn, #bugList [class*="sqn"], #bugList span')].filter(e => e.getBoundingClientRect().width > 1 && /^\d{3}$/.test(e.textContent.trim())).map(e => [e.textContent.trim(), getComputedStyle(e).color, getComputedStyle(e).backgroundColor]))
    await W.shot(s, `c23${tag}-saber-help`)
    W.check(`C23-${tag}-help-number-grey-not-colour`, hl.length > 0 && hl.every(x => x[1] !== 'rgb(54, 212, 54)'), { helpNumbers: hl, saber149: 'rgb(54, 212, 54) is the saved green' }, [`c23${tag}-saber-help.png`])
    W.say("  lot end")
  }
  // ---------------- C24: more / read / struck lines (Kestrel reads; Saber makes seven account changes)
  W.lot('c35-c24-' + tag, 'v2')
  {
    const { s } = await W.world(size)
    for (const v of ['none', 'plan', 'view', 'plan']) await W.setAccess(s, 'Hunter', 149, v)
    await W.setAccess(s, 'Kestrel', 142, 'plan'); await W.setAccess(s, 'Hunter', 150, 'plan')
    await W.signOut(s); await W.signIn(s, 'ad9')
    await W.display(s)
    await W.saveColour(s, 149, 120, null, `c24${tag}-save149`); await W.saveColour(s, 142, 280, null, `c24${tag}-save142`)
    await W.bellOpen(s, `c24${tag}-bell`)
    const b = await W.bellRead(s); await W.shot(s, `c24${tag}-bell-list`, '[data-testid="bell-list"]')
    const rc = { 142: await W.rowColours(s).catch(() => null) }
    W.row(`C24-${tag}-lines-and-more`, 'RECORD', { n: b.lines.length, more: b.more, lines: nums(b), show: showOf(b) })
    // open the older lines
    const mo = await W.shown(s, '[data-testid="bell-more"]')
    if (mo) { await W.press(s, '[data-testid="bell-more"]', `c24${tag}-more`, 600) }
    const b2 = await W.bellRead(s)
    W.row(`C24-${tag}-after-more`, 'RECORD', { moreWasShown: mo, n: b2.lines.length, lines: nums(b2) })
    // read one line (tap), then Mark all read
    const mk = await W.shown(s, '[data-testid="bell-markall"]')
    if (mk) await W.press(s, '[data-testid="bell-markall"]', `c24${tag}-markall`, 700)
    const b3 = await W.bellRead(s)
    const rows = await W.bellRead(s)
    await W.shot(s, `c24${tag}-bell-all-read`, '[data-testid="bell-list"]')
    const colTexts = b3 ? b3.lines.filter(l => l.num).map(l => [l.num.t, l.num.color, l.unread]) : null
    // the colours Display holds, for comparison
    await W.bellClose(s); await W.display(s)
    const dr = await W.rowColours(s)
    W.check(`C24-${tag}-read-lines-keep-colour`, !!colTexts && colTexts.length > 0 && colTexts.every(c => dr[c[0]] && c[1] === dr[c[0]].text), { colTexts, display: Object.fromEntries(Object.entries(dr).map(([k, v]) => [k, v.text])), markAllWas: mk, unreadLeft: b3 && b3.lines.filter(l => l.unread).length }, [`c24${tag}-bell-all-read.png`])
    W.say("  lot end")
  }
  // ---------------- C35: opening Display does not put his bell out (Hunter)
  W.lot('c35-c35-' + tag, 'v2')
  {
    const { s } = await W.world(size)
    await W.setAccess(s, 'Hunter', 150, 'plan')
    await W.signOut(s); await W.signIn(s, 'ad2')
    const lit0 = await W.bellLit(s)
    await W.shot(s, `c35${tag}-hunter-bell-lit`)
    await W.display(s); await W.shot(s, `c35${tag}-display-open`)
    await W.sleep(10000)
    const pv = await W.pvRead(s)
    await W.go(s, 'editsched'); await W.sleep(800)
    const lit1 = await W.bellLit(s); await W.shot(s, `c35${tag}-editsched-bell`)
    await W.bellOpen(s, `c35${tag}-bell-opened`)
    const b = await W.bellRead(s)
    W.check(`C35-${tag}-bell-still-lit-lines-unread`, lit0 === true && lit1 === true && b.lines.length > 0 && b.lines.every(l => l.unread) && pv.lines.every(l => l.un && l.dot === W.ACCENT_DOT), { lit0, lit1, lines: nums(b), preview: pv.lines.map(l => [l.w.slice(0, 40), l.un, l.dot]) }, [`c35${tag}-display-open.png`, `c35${tag}-bell-opened-list.png`])
    W.say("  lot end")
  }
  // ---------------- C36: Show off (Hunter, with 149 and 150 given and distinct colours)
  W.lot('c35-c36-' + tag, 'v2')
  {
    const { s } = await W.world(size)
    await W.setAccess(s, 'Hunter', 150, 'plan')
    await W.signOut(s); await W.signIn(s, 'ad2'); await W.display(s)
    await W.saveColour(s, 149, 120); await W.saveColour(s, 142, 280); await W.saveColour(s, 150, 20)
    const rc = await W.rowColours(s)
    const state = async name => {
      await W.bellOpen(s, name)
      const b = await W.bellRead(s); const info = { show: showOf(b), nums: b.lines.map(l => [l.num && l.num.t, l.num && l.num.color, l.after && l.after.color]) }
      if (name) await W.shot(s, name + '-list', '[data-testid="bell-list"]')
      await W.bellClose(s); return info
    }
    const run = async (label, set, nm) => { await W.bellOpen(s); await W.showSet(s, set); await W.bellClose(s); const st = await state(nm); await W.display(s); const rows = await W.dspRows(s); await W.shot(s, nm + '-display'); return { label, bell: st, rows: rows.map(r => r.num), swatches: rows.map(r => r.swatch) } }
    const a = await run('149 off', { '142': true, '149': false, '150': true }, `c36${tag}-149off`)
    const b = await run('142 off, 149 on', { '142': false, '149': true, '150': true }, `c36${tag}-142off`)
    const c = await run('only 150', { '142': false, '149': false, '150': true }, `c36${tag}-only150`)
    const d = await run('all back', { '142': true, '149': true, '150': true }, `c36${tag}-allback`)
    W.row(`C36-${tag}-show-off-states`, 'RECORD', { colours: Object.fromEntries(Object.entries(rc).map(([k, v]) => [k, v.text])), a, b, c, d })
    const keepsRows = [a, b, c, d].every(x => x.rows.join() === '142,149,150')
    const greyOff = a.bell.show.find(x => x[0] === '149')
    W.check(`C36-${tag}-display-keeps-all-rows-142-first`, keepsRows, { rows: [a.rows, b.rows, c.rows, d.rows] }, [`c36${tag}-149off-display.png`])
    W.check(`C36-${tag}-off-button-plain-grey`, !!greyOff && greyOff[1] === false && greyOff[2] !== rc['149'].text, { off149: greyOff }, [`c36${tag}-149off-list.png`])
    W.say("  lot end")
  }
  // ---------------- C37: Saber's 149, off from the start
  W.lot('c35-c37-' + tag, 'v2')
  {
    const { s } = await W.world(size, { sqn150: false })
    await W.signOut(s); await W.signIn(s, 'ad')
    await W.display(s); await W.shot(s, `c37${tag}-saber-display`)
    const r0 = await W.dspRows(s); const pv0 = await W.pvRead(s)
    W.check(`C37-${tag}-display-lists-149-though-off`, r0.some(r => r.num === '149'), { rows: r0.map(r => r.num), previewShow: pv0.show, previewWords: pv0.words }, [`c37${tag}-saber-display.png`])
    await W.saveColour(s, 149, 120, null, `c37${tag}-save149`)
    await W.shot(s, `c37${tag}-display-after-save`)
    const pv1 = await W.pvRead(s)
    await W.bellOpen(s, `c37${tag}-bell-149off`)
    const b = await W.bellRead(s); await W.shot(s, `c37${tag}-bell-149off-list`, '[data-testid="bell-list"]')
    const s149 = b.show.find(x => x.t === '149'), s142 = b.show.find(x => x.t === '142')
    W.check(`C37-${tag}-bell-149-grey-142-light-blue-no-numbers`, !!s149 && !s149.on && s149.color === 'rgb(182, 192, 203)' && s142.on && b.lines.every(l => !l.num), { show: showOf(b), numbers: b.lines.filter(l => l.num).length }, [`c37${tag}-bell-149off-list.png`])
    await W.showSet(s, { '149': true }); await W.sleep(400)
    const b2 = await W.bellRead(s); await W.shot(s, `c37${tag}-bell-149on-list`, '[data-testid="bell-list"]')
    W.row(`C37-${tag}-149-switched-on`, 'RECORD', { show: showOf(b2), lines: nums(b2), greenIs: 'rgb(54, 212, 54)?' })
    W.row(`C37-${tag}-reading-b-preview-vs-bell`, 'RECORD', { reading: "the reading's case — shown to him", previewShowButtons: pv1.show, previewLines: pv1.lines.map(l => [l.w.slice(0, 30), l.num]), realBellWith149Off: showOf(b) })
    W.say("  lot end")
  }
}
await W.finish()
