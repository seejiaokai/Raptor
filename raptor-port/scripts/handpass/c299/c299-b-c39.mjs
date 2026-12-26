// c299-b-c39 v1 (Walker B) — C30 (two tabs), C38 (a Save leaves no trace), C39 (a failed Save under ?savefail), C40 (Admin -> Data's clean-ups).
import * as W from './c299-b-lib2.mjs'
const sizes = [['D', W.DESK], ['P', W.PHONE]]
const showOf = b => b ? b.show.map(x => [x.t, x.on, x.color]) : null
for (const [tag, size] of sizes) {
  // ---------------- C30: two tabs of one browser context (D only)
  if (tag === 'D') {
    W.lot('c39-c30-' + tag, 'v1')
    const { p, s } = await W.world(size, { sqn150: false })
    await W.signOut(s); await W.signIn(s, 'ad2'); await W.display(s)
    const s2 = await W.win(p)
    await W.signIn(s2, 'ad2'); await W.display(s2)
    W.row('C30-two-tabs-open', 'RECORD', { tab1: await W.rowColours(s), tab2: await W.rowColours(s2) })
    await W.saveColour(s, 149, 120, null, 'c30-tab1-save149-green')
    await W.saveColour(s2, 142, 280, null, 'c30-tab2-save142-purple')
    const t2before = await W.rowColours(s2); const t1before = await W.rowColours(s)
    W.row('C30-before-reload', 'RECORD', { tab1: t1before, tab2: t2before, note: 'no live sync between tabs on this build' })
    await s.page.reload(); await s.page.waitForSelector('#luser, #page-admin, #vWeek .day', { timeout: 30000 }); await W.sleep(700)
    await s2.page.reload(); await s2.page.waitForSelector('#luser, #page-admin, #vWeek .day', { timeout: 30000 }); await W.sleep(700)
    for (const t of [s, s2]) if (await W.shown(t, '#luser')) await W.signIn(t, 'ad2')
    await W.display(s); await W.display(s2)
    await W.shot(s, 'c30-tab1-after-reload'); await W.shot(s2, 'c30-tab2-after-reload')
    const a1 = await W.rowColours(s), a2 = await W.rowColours(s2)
    W.check('C30-each-save-writes-only-his-own-row', a1['149'].text === 'rgb(62, 214, 62)' && a1['142'].text !== 'rgb(242, 140, 40)' && JSON.stringify(a1) === JSON.stringify(a2), { tab1: Object.fromEntries(Object.entries(a1).map(([k, v]) => [k, v.text])), tab2: Object.fromEntries(Object.entries(a2).map(([k, v]) => [k, v.text])), green: 'rgb(62, 214, 62)' }, ['c30-tab1-after-reload.png', 'c30-tab2-after-reload.png'])
    W.say("  lot end")
  }
  // ---------------- C38: a Save leaves no trace
  W.lot('c39-c38-' + tag, 'v1')
  {
    const { s } = await W.world(size, { sqn150: false })
    await W.signOut(s); await W.signIn(s, 'ad2')
    await W.bellOpen(s); const hb0 = await W.bellRead(s); const n0 = hb0.lines.length; await W.bellClose(s)
    await W.go(s, 'editsched'); await W.sleep(600)
    const lit0 = await W.bellLit(s)
    await W.signOut(s); await W.signIn(s, 'ad')
    await W.bellOpen(s); const sb0 = await W.bellRead(s); await W.bellClose(s)
    const mark = await W.notesMark(s)
    await W.display(s)
    await W.saveColour(s, 142, 280, null, `c38${tag}-save142`); await W.saveColour(s, 149, 120, null, `c38${tag}-save149`); await W.saveColour(s, 142, 20, null, `c38${tag}-save142b`)
    const notes = await W.notesSince(s, mark)
    await W.bellOpen(s, `c38${tag}-saber-bell`); const sb1 = await W.bellRead(s); await W.bellClose(s)
    await W.signOut(s); await W.signIn(s, 'ad2')
    await W.bellOpen(s, `c38${tag}-hunter-bell`); const hb1 = await W.bellRead(s); await W.bellClose(s)
    await W.go(s, 'editsched'); await W.sleep(600)
    const chg = await s.page.evaluate(() => { const b = document.getElementById('histBtn') || [...document.querySelectorAll('button')].find(x => /changes|history/i.test((x.title || '') + (x.getAttribute('aria-label') || '') + x.id)); return b ? (b.id || b.title) : null })
    W.check(`C38-${tag}-no-new-bell-line`, sb1.lines.length === sb0.lines.length && hb1.lines.length === n0, { saberBefore: sb0.lines.length, saberAfter: sb1.lines.length, hunterBefore: n0, hunterAfter: hb1.lines.length, saberLines: sb1.lines.map(l => l.words.slice(0, 60)), notesWhileSaving: notes, changesButton: chg }, [`c38${tag}-hunter-bell-list.png`])
    W.row(`C38-${tag}-changes-window`, 'NOT WALKED', { reason: 'the changes window (All changes / New to you) not opened by this script; bell counts and notes only', changesButtonFound: chg })
    W.say("  lot end")
  }
  // ---------------- C39: a failed Save (?savefail), Saber (Hunter's Plan of 149 cannot be given under a refusing save)
  W.lot('c39-c39-' + tag, 'v1')
  {
    const p = await W.profile({ size }); const s = await W.win(p, '?savefail')
    await W.signIn(s, 'ad'); await W.display(s)
    await W.dspOpen(s, 142, `c39${tag}-open`)
    await W.dspSet(s, 'hue', 280, `c39${tag}-slid`)
    const lay0 = await s.page.evaluate(() => { const t = document.querySelector('[data-testid="display-hue"]'); const r = t.getBoundingClientRect(); const top = document.getElementById('topbar') || document.querySelector('header'); return { sliderTop: Math.round(r.top), topbarBottom: top ? Math.round(top.getBoundingClientRect().bottom) : null } })
    await W.dspSave(s, `c39${tag}-save`)
    await W.sleep(900)
    const bd = await W.band(s)
    const lay1 = await s.page.evaluate(() => { const t = document.querySelector('[data-testid="display-hue"]'); const r = t.getBoundingClientRect(); const b = [...document.querySelectorAll('[data-testid="save-status"], .savestat, #saveStatus, .save-fail, [role="status"]')].find(e => /Not saved/.test(e.textContent) && e.getBoundingClientRect().width > 1); const br = b && b.getBoundingClientRect(); return { sliderTop: Math.round(r.top), bandTop: br && Math.round(br.top), bandBottom: br && Math.round(br.bottom), overSlider: !!br && br.bottom > r.top && br.top < r.bottom } })
    await W.shot(s, `c39${tag}-band`)
    W.check(`C39-${tag}-band-shows-nothing-covered`, !!bd && /Not saved/.test(bd) && !lay1.overSlider, { band: bd, lay0, lay1 }, [`c39${tag}-band.png`])
    const st = await W.dspState(s); const rows = await W.dspRows(s)
    await W.bellOpen(s, `c39${tag}-bell-after-failed`); const b = await W.bellRead(s); await W.bellClose(s)
    W.row(`C39-${tag}-row-after-failed-save`, 'RECORD', { st, rows: rows.map(r => [r.num, r.swatch]), bellShow: showOf(b) })
    // a second squadron saved meanwhile
    await W.display(s); await W.dspOpen(s, 149); await W.dspSet(s, 'hue', 120); await W.dspSave(s, `c39${tag}-save-149`)
    W.row(`C39-${tag}-second-save`, 'RECORD', { band: await W.band(s), st: await W.dspState(s) })
    // Reset under savefail
    await W.dspReset(s, `c39${tag}-reset`)
    W.row(`C39-${tag}-reset`, 'RECORD', { band: await W.band(s), st: await W.dspState(s), rows: (await W.dspRows(s)).map(r => [r.num, r.swatch]), note: await W.note(s) })
    // a squadron pick, the member-view switch
    const mark = await W.notesMark(s)
    const pk = await W.pick(s, 149)
    await W.shot(s, `c39${tag}-after-pick`)
    W.row(`C39-${tag}-pick-149`, 'RECORD', { picked: await W.pickedNum(s), ok: pk, where: await W.where(s), notes: await W.notesSince(s, mark), band: await W.band(s) })
    const badge = await W.shown(s, '#roleBadge')
    if (badge) {
      const m2 = await W.notesMark(s); await W.press(s, '#roleBadge', `c39${tag}-badge`, 800)
      W.row(`C39-${tag}-member-view-switch`, 'RECORD', { where: await W.where(s), notes: await W.notesSince(s, m2), band: await W.band(s), badgeText: await s.page.evaluate(() => document.getElementById('roleBadge')?.textContent.trim()) })
    } else W.row(`C39-${tag}-member-view-switch`, 'NOT WALKED', { reason: 'no role badge drawn on this size' })
    W.row(`C39-${tag}-bell-line-to-another-squadron`, 'NOT WALKED', { reason: 'no bell line of another squadron can be made under ?savefail (every account change save is refused)' })
    // a reload under savefail (the switch is per tab load: reload keeps ?savefail in the address)
    await s.page.reload(); await s.page.waitForSelector('#luser, #page-admin, #vWeek .day', { timeout: 30000 }); await W.sleep(700)
    if (await W.shown(s, '#luser')) await W.signIn(s, 'ad')
    await W.display(s)
    W.row(`C39-${tag}-after-reload`, 'RECORD', { rows: (await W.dspRows(s)).map(r => [r.num, r.swatch]), band: await W.band(s) })
    W.say("  lot end")
  }
  // ---------------- C40: Admin -> Data's clean-ups (D only)
  if (tag === 'D') {
    W.lot('c39-c40-' + tag, 'v1')
    const { s } = await W.world(size, { sqn150: false })
    await W.display(s); await W.saveColour(s, 149, 120, null, 'c40-save149')
    const before = await W.rowColours(s)
    await W.adminCat(s, 'Data'); await W.sleep(600); await W.shot(s, 'c40-data-page')
    const btns = await s.page.evaluate(() => [...document.querySelectorAll('#page-admin button')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.textContent.replace(/\s+/g, ' ').trim()).filter(t => /clear|delete|reset|wipe|clean/i.test(t)))
    W.row('C40-data-controls', 'RECORD', { clearControls: btns })
    let idx = 0
    for (const label of btns.slice(0, 3)) {
      idx++
      const ok = await s.page.evaluate(l => { const b = [...document.querySelectorAll('#page-admin button')].find(x => x.getBoundingClientRect().width > 1 && x.textContent.replace(/\s+/g, ' ').trim() === l); if (!b) return false; b.setAttribute('data-c299b-clr', '1'); return true }, label)
      if (!ok) continue
      await W.press(s, '[data-c299b-clr="1"]', `c40-press-${idx}`, 700)
      const dlg = await s.page.evaluate(() => [...document.querySelectorAll('.floatwin, [role="dialog"], .confirm, .modal')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.textContent.replace(/\s+/g, ' ').trim().slice(0, 200)))
      W.row(`C40-pressed-${idx}`, 'RECORD', { label, dialog: dlg })
      await s.page.evaluate(() => document.querySelector('[data-c299b-clr="1"]')?.removeAttribute('data-c299b-clr'))
      const conf = await s.page.evaluate(() => { const b = [...document.querySelectorAll('.floatwin button, [role="dialog"] button, .confirm button, .modal button')].filter(x => x.getBoundingClientRect().width > 1).find(x => /^(clear|delete|yes|confirm|ok)/i.test(x.textContent.trim())); if (!b) return null; b.setAttribute('data-c299b-ok', '1'); return b.textContent.trim() })
      if (conf) { await W.press(s, '[data-c299b-ok="1"]', `c40-confirm-${idx}`, 1000); W.row(`C40-confirmed-${idx}`, 'RECORD', { confirmedWith: conf, notes: await s.page.evaluate(() => (window.__a282notes || []).slice(-2)) }) }
      else await s.page.keyboard.press('Escape')
      await W.sleep(400)
    }
    await s.page.reload(); await s.page.waitForSelector('#luser, #page-admin, #vWeek .day', { timeout: 30000 }); await W.sleep(700)
    if (await W.shown(s, '#luser')) await W.signIn(s, 'ad')
    await W.display(s); await W.shot(s, 'c40-display-after')
    const after = await W.rowColours(s)
    W.row('C40-colours-after-clean-ups', JSON.stringify(after['149']) === JSON.stringify(before['149']) ? 'RECORD' : 'RECORD', { survived: after['149'].text === before['149'].text, before149: before['149'].text, after149: after['149'].text, pressed: btns.slice(0, 3) })
    W.say("  lot end")
  }
}
await W.finish()
