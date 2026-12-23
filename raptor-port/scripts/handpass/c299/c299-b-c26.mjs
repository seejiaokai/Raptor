// c299-b-c26 v1 (Walker B) — C31 C32 C33 C34 (Undo / Redo around a Save), then C26 C27 C28 C29 (his alone, logout with a slide, reload, second squadron's Save).
// D then P (C33, C34 D only). Run from raptor-port/: node scripts/handpass/c299/c299-b-c26.mjs --out docs/img/handpass/2026-12-05-msq-s3-bl2/b
import * as W from './c299-b-lib2.mjs'
const sizes = [['D', W.DESK], ['P', W.PHONE]]
const ud = async s => ({ undo: await W.undoTitle(s), redo: await W.redoTitle(s) })
/* an ordinary change on Edit Schedule: a scheduler note typed into the first day's notes box */
async function remark(s, text, name) {
  await W.go(s, 'editsched'); await W.sleep(1000)
  const ok = await s.page.evaluate(() => {
    const e = [...document.querySelectorAll('.sched-note, [data-pnote], textarea, [contenteditable="true"], .notes-box, .snotes')].find(n => n.getBoundingClientRect().width > 1 && n.getBoundingClientRect().height > 1)
    if (e) { e.setAttribute('data-c299b-rm', '1'); return e.tagName + '.' + String(e.className).slice(0, 30) }
    const t = [...document.querySelectorAll('*')].filter(n => n.children.length === 0 && /^No notes yet/.test(n.textContent.trim()) && n.getBoundingClientRect().width > 1)[0]
    if (!t) return null; t.setAttribute('data-c299b-rm', '1'); return 'text:' + t.tagName
  })
  if (!ok) { W.say('  remark: no notes box'); return null }
  await W.press(s, '[data-c299b-rm="1"]', null, 500)
  await s.page.keyboard.type(text, { delay: 20 })
  await s.page.keyboard.press('Tab'); await W.sleep(700)
  if (name) await W.shot(s, name)
  return { box: ok, ud: await ud(s) }
}
for (const [tag, size] of sizes) {
  W.lot('c26-' + tag, 'v1')
  const { s } = await W.world(size)
  W.row(`setup-${tag}-kestrel-plan-142`, 'RECORD', { n: await W.setAccess(s, 'Kestrel', 142, 'plan') })
  await W.signOut(s); await W.signIn(s, 'ad2')
  // ---- C31 Undo with nothing before
  const u0 = await ud(s)
  W.row(`C31-${tag}-fresh`, u0.undo && u0.undo.disabled ? 'PASS' : 'FAIL', u0)
  await W.display(s)
  const sv = await W.saveColour(s, 149, 120, null, `c31${tag}-save-green`)
  const u1 = await ud(s)
  W.check(`C31-${tag}-undo-grey-after-save`, !!u1.undo && u1.undo.disabled && u1.redo.disabled, { u1, rows: await W.rowColours(s), st: sv }, [`c31${tag}-save-green.png`])
  // ---- C32 an ordinary change, a Save, Undo, Redo
  const r1 = await remark(s, 'walkB remark', `c32${tag}-remark`)
  W.row(`C32-${tag}-remark-made`, r1 && r1.ud.undo && !r1.ud.undo.disabled ? 'RECORD' : 'NOT WALKED', r1)
  if (r1 && r1.ud.undo && !r1.ud.undo.disabled) {
    await W.display(s)
    await W.saveColour(s, 149, 200, null, `c32${tag}-save-blue`)
    const before = await W.rowColours(s); const u2 = await ud(s)
    W.row(`C32-${tag}-after-save`, 'RECORD', { u2, rows: before })
    await W.undo(s, `c32${tag}-undo`)
    const u3 = await ud(s); const afterUndo = await W.rowColours(s)
    const nt = await s.page.evaluate(() => (document.getElementById('toastEl')?.textContent || '').trim())
    W.check(`C32-${tag}-undo-takes-remark-colour-stays`, JSON.stringify(afterUndo['149']) === JSON.stringify(before['149']) && !!u3.redo && !u3.redo.disabled, { u2, u3, before149: before['149'], after149: afterUndo['149'], note: nt }, [`c32${tag}-undo.png`])
    await W.redo(s, `c32${tag}-redo`)
    const u4 = await ud(s); const afterRedo = await W.rowColours(s)
    W.check(`C32-${tag}-redo-brings-remark-colour-stays`, JSON.stringify(afterRedo['149']) === JSON.stringify(before['149']), { u4, after149: afterRedo['149'] }, [`c32${tag}-redo.png`])
  }
  if (tag === 'D') {
    // ---- C33 a waiting Redo, then a Save
    const r2 = await remark(s, 'second', `c33${tag}-remark`)
    await W.undo(s, `c33${tag}-undo`)
    const uA = await ud(s)
    await W.display(s)
    await W.saveColour(s, 142, 300, null, `c33${tag}-save-142`)
    const uB = await ud(s)
    W.row(`C33-${tag}-redo-after-save`, 'RECORD', { remarkMade: r2 && r2.ud, afterUndo: uA, afterSave: uB, rows: await W.rowColours(s) })
    if (uB.redo && !uB.redo.disabled) { await W.redo(s, `c33${tag}-redo`); W.row(`C33-${tag}-redo-pressed`, 'RECORD', { ud: await ud(s), rows: await W.rowColours(s), where: await W.where(s) }) }
    // ---- C34 Undo / Redo with a slide open (card 125)
    await W.display(s)
    await W.dspOpen(s, 149, `c34${tag}-open`)
    await W.dspSet(s, 'hue', 60, `c34${tag}-slid`)
    const sA = { st: await W.dspState(s), rows: await W.rowColours(s), ud: await ud(s) }
    await W.undo(s, `c34${tag}-undo`)
    const sB = { st: await W.dspState(s), rows: await W.rowColours(s), ud: await ud(s), where: await W.where(s), note: await s.page.evaluate(() => (document.getElementById('toastEl')?.textContent || '').trim()) }
    W.row(`C34-${tag}-undo-with-slide`, 'RECORD', { before: sA, after: sB })
    if (!sB.ud.redo.disabled) { await W.redo(s, `c34${tag}-redo`); W.row(`C34-${tag}-redo-with-slide`, 'RECORD', { st: await W.dspState(s).catch(() => null), ud: await ud(s), where: await W.where(s) }) }
  }
  // ---- C26 his alone, across sign-ins
  await W.signOut(s); await W.signIn(s, 'ad2'); await W.display(s)
  await W.saveColour(s, 149, 120, null, `c26${tag}-hunter-save-green`)
  const hunterRows = await W.rowColours(s)
  await W.signOut(s); await W.signIn(s, 'ad9'); await W.display(s)
  const kRows0 = await W.rowColours(s)
  await W.saveColour(s, 149, 300, null, `c26${tag}-kestrel-save`)
  const kRows1 = await W.rowColours(s)
  await W.signOut(s); await W.signIn(s, 'ad'); await W.display(s); await W.shot(s, `c26${tag}-saber-display`)
  const sRows = await W.rowColours(s)
  await W.bellOpen(s, `c26${tag}-saber-bell`); const sBell = await W.bellRead(s); await W.bellClose(s)
  await W.signOut(s); await W.signIn(s, 'ad2'); await W.display(s); await W.shot(s, `c26${tag}-hunter-back`)
  const hRows2 = await W.rowColours(s)
  await W.bellOpen(s, `c26${tag}-hunter-bell`); const hBell = await W.bellRead(s); await W.bellClose(s)
  W.check(`C26-${tag}-his-alone`, kRows0['149'].text === 'rgb(212, 175, 55)' && kRows1['149'].text !== hunterRows['149'].text && sRows['149'].text === 'rgb(212, 175, 55)' && hRows2['149'].text === hunterRows['149'].text,
    { hunterGreen: hunterRows['149'].text, kestrelBefore: kRows0['149'].text, kestrelAfter: kRows1['149'].text, saber149: sRows['149'].text, hunterBack: hRows2['149'].text, saberShow: sBell && sBell.show.map(x => [x.t, x.on, x.color]), hunterShow: hBell && hBell.show.map(x => [x.t, x.on, x.color]), hunterLineNums: hBell && hBell.lines.map(l => [l.num && l.num.color, l.after && l.after.color]) }, [`c26${tag}-hunter-back.png`])
  // ---- C27 logout with a slide open
  await W.dspOpen(s, 149, `c27${tag}-open`); await W.dspSet(s, 'hue', 200, `c27${tag}-slid`)
  await W.signOut(s); await W.signIn(s, 'ad'); await W.sleep(600)
  const land = await W.where(s)
  await W.shot(s, `c27${tag}-saber-landing`)
  await W.display(s)
  const c27 = { landing: land, rows: await W.dspRows(s), st: await W.dspState(s) }
  await W.shot(s, `c27${tag}-saber-display`)
  W.row(`C27-${tag}-saber-after-hunters-slide`, c27.rows.every(r => !r.open) && c27.rows.find(r => r.num === '149').swatch === 'rgb(212, 175, 55)' ? 'PASS' : 'FAIL', c27)
  await W.signOut(s); await W.signIn(s, 'ad2'); await W.display(s); await W.dspOpen(s, 149); await W.dspSet(s, 'hue', 200)
  await W.signOut(s); await W.signIn(s, 'ad9'); await W.sleep(600)
  const land2 = await W.where(s); await W.shot(s, `c27${tag}-kestrel-landing`)
  await W.display(s)
  W.row(`C27-${tag}-kestrel-after-hunters-slide`, 'RECORD', { landing: land2, rows: await W.dspRows(s), st: await W.dspState(s) })
  await W.signOut(s); await W.signIn(s, 'ad2'); await W.display(s)
  W.row(`C27-${tag}-hunter-back`, 'RECORD', { rows: await W.dspRows(s), st: await W.dspState(s) })
  // ---- C28 reload / fresh sign-in keep it
  await s.page.reload(); await s.page.waitForSelector('#luser, #vWeek .day, #page-admin', { timeout: 30000 }); await W.sleep(700)
  const afterReload = { who: await s.page.evaluate(() => !!document.getElementById('luser')) }
  if (afterReload.who) await W.signIn(s, 'ad2')
  await W.display(s); await W.shot(s, `c28${tag}-after-reload`)
  const rr = await W.rowColours(s)
  await W.bellOpen(s, `c28${tag}-bell-after-reload`); const rb = await W.bellRead(s); await W.bellClose(s)
  await W.signOut(s); await W.signIn(s, 'ad2'); await W.display(s)
  const rr2 = await W.rowColours(s)
  W.check(`C28-${tag}-reload-and-signin-keep-green`, rr['149'].text === hunterRows['149'].text && rr2['149'].text === hunterRows['149'].text && !!rb.show.find(x => x.t === '149' && x.color === hunterRows['149'].text), { green: hunterRows['149'].text, afterReload: rr['149'].text, afterSignin: rr2['149'].text, signedInAfterReload: !afterReload.who, show: rb.show.map(x => [x.t, x.on, x.color]) }, [`c28${tag}-after-reload.png`])
  // ---- C29 a second squadron's Save keeps the first
  await W.signOut(s); await W.signIn(s, 'ad'); await W.display(s)
  await W.saveColour(s, 149, 120, null, `c29${tag}-save149`)
  const a1 = await W.rowColours(s)
  await W.saveColour(s, 142, 280, null, `c29${tag}-save142`)
  const a2 = await W.rowColours(s)
  await W.saveColour(s, 150, 20, null, `c29${tag}-save150`)
  const a3 = await W.rowColours(s)
  await W.saveColour(s, 149, 170, null, `c29${tag}-save149b`)
  const a4 = await W.rowColours(s)
  await W.go(s, 'editsched'); await W.display(s)
  const a5 = await W.rowColours(s)
  await s.page.reload(); await s.page.waitForSelector('#luser, #vWeek .day, #page-admin', { timeout: 30000 }); await W.sleep(700)
  if (await W.shown(s, '#luser')) await W.signIn(s, 'ad')
  await W.display(s); await W.shot(s, `c29${tag}-after-reload`)
  const a6 = await W.rowColours(s)
  await W.bellOpen(s, `c29${tag}-bell`); const ab = await W.bellRead(s); await W.bellClose(s)
  const t = r => r['149'].text + '|' + r['142'].text + '|' + r['150'].text
  W.check(`C29-${tag}-each-save-keeps-the-others`, a2['149'].text === a1['149'].text && a3['149'].text === a1['149'].text && a3['142'].text === a2['142'].text && a4['142'].text === a2['142'].text && a4['150'].text === a3['150'].text && a5['149'].text === a4['149'].text && t(a6) === t(a4), { a1: t(a1), a2: t(a2), a3: t(a3), a4: t(a4), a5: t(a5), a6: t(a6), bellShow: ab && ab.show.map(x => [x.t, x.on, x.color]) }, [`c29${tag}-after-reload.png`])
  await W.finish().catch(() => {})
}
