// c299-b-c31 v1 (Walker B) — C31 C32 C33 C34 again, fixed: Undo moves the person to Edit Schedule (the change was out of view),
// so the colours are read after going back to Display. D then P (C33, C34 D only).
import * as W from './c299-b-lib2.mjs'
const sizes = [['D', W.DESK], ['P', W.PHONE]]
const ud = async s => ({ undo: await W.undoTitle(s), redo: await W.redoTitle(s) })
async function remark(s, text, name) {
  await W.go(s, 'editsched'); await W.sleep(1000)
  const ok = await s.page.evaluate(() => {
    const e = [...document.querySelectorAll('.ah-note')].find(n => n.getBoundingClientRect().width > 1 && n.getBoundingClientRect().height > 1)
    if (!e) return null; e.setAttribute('data-c299b-rm', '1'); return e.tagName + '.' + String(e.className).slice(0, 30)
  })
  if (!ok) { W.say('  remark: no notes box'); return null }
  await W.press(s, '[data-c299b-rm="1"]', null, 500)
  await s.page.keyboard.type(text, { delay: 20 })
  await s.page.keyboard.press('Tab'); await W.sleep(700)
  if (name) await W.shot(s, name)
  return { box: ok, ud: await ud(s) }
}
const colours = async s => { await W.display(s); return W.rowColours(s) }
for (const [tag, size] of sizes) {
  W.lot('c31-' + tag, 'v1')
  const { s } = await W.world(size, { sqn150: false })
  await W.signOut(s); await W.signIn(s, 'ad2')
  await W.go(s, 'editsched'); await W.sleep(800)
  const u0 = await ud(s); await W.shot(s, `c31${tag}-fresh-editsched`)
  W.row(`C31-${tag}-fresh-undo-grey`, u0.undo && u0.undo.disabled && u0.redo.disabled ? 'PASS' : 'FAIL', u0)
  await W.display(s)
  const sv = await W.saveColour(s, 149, 120, null, `c31${tag}-save-green`)
  await W.go(s, 'editsched'); await W.sleep(600)
  const u1 = await ud(s); await W.shot(s, `c31${tag}-editsched-after-save`)
  W.check(`C31-${tag}-undo-grey-after-save`, !!u1.undo && u1.undo.disabled && u1.redo.disabled, { u1, hue: sv.hue }, [`c31${tag}-editsched-after-save.png`])
  if (u1.undo && !u1.undo.disabled) await W.undo(s)
  // C32
  const r1 = await remark(s, 'walkB remark', `c32${tag}-remark`)
  W.row(`C32-${tag}-remark-made`, r1 && r1.ud.undo && !r1.ud.undo.disabled ? 'RECORD' : 'NOT WALKED', r1)
  if (r1 && r1.ud.undo && !r1.ud.undo.disabled) {
    await W.display(s)
    await W.saveColour(s, 149, 200, null, `c32${tag}-save-blue`)
    const before = await W.rowColours(s); const u2 = await ud(s)
    await W.undo(s, `c32${tag}-undo`)
    const u3 = await ud(s); const w3 = await W.where(s)
    const nt = await s.page.evaluate(() => (document.getElementById('toastEl')?.textContent || '').trim())
    const afterUndo = await colours(s); await W.shot(s, `c32${tag}-display-after-undo`)
    const remarkGone = await W.go(s, 'editsched').then(() => W.sleep(600)).then(() => s.page.evaluate(() => [...document.querySelectorAll('.ah-note')].map(n => n.textContent.trim()).filter(t => /walkB/.test(t)).length))
    W.check(`C32-${tag}-undo-takes-remark-colour-stays`, afterUndo['149'].text === before['149'].text && !!u3.redo && !u3.redo.disabled && remarkGone === 0, { undoTitleBefore: u2.undo.title, afterUndoLanding: w3.page, redoTitle: u3.redo.title, note: nt, colourBefore: before['149'].text, colourAfterUndo: afterUndo['149'].text, remarkCountOnPage: remarkGone }, [`c32${tag}-undo.png`, `c32${tag}-display-after-undo.png`])
    await W.redo(s, `c32${tag}-redo`)
    const u4 = await ud(s)
    const remarkBack = await s.page.evaluate(() => [...document.querySelectorAll('.ah-note')].map(n => n.textContent.trim()).filter(t => /walkB/.test(t)).length)
    const afterRedo = await colours(s)
    W.check(`C32-${tag}-redo-brings-remark-colour-stays`, afterRedo['149'].text === before['149'].text && remarkBack > 0, { u4, remarkCountOnPage: remarkBack, colourAfterRedo: afterRedo['149'].text }, [`c32${tag}-redo.png`])
  }
  if (tag === 'D') {
    // C33
    await remark(s, 'second', `c33${tag}-remark`)
    await W.undo(s, `c33${tag}-undo`)
    const uA = await ud(s)
    await colours(s)
    await W.saveColour(s, 142, 300, null, `c33${tag}-save-142`)
    const uB = await ud(s)
    W.row(`C33-${tag}-redo-state-after-save`, 'RECORD', { afterUndo: uA, afterSave: uB })
    if (uB.redo && !uB.redo.disabled) {
      await W.redo(s, `c33${tag}-redo`)
      const wR = await W.where(s)
      const rem = await s.page.evaluate(() => [...document.querySelectorAll('.ah-note')].map(n => n.textContent.trim()).filter(t => /second/.test(t)).length)
      const cc = await colours(s)
      W.row(`C33-${tag}-redo-pressed`, 'RECORD', { ud: await ud(s), landing: wR.page, noteBack: rem, colours142: cc['142'].text })
    }
    // C34
    await W.display(s)
    await W.dspOpen(s, 149, `c34${tag}-open`)
    await W.dspSet(s, 'hue', 60, `c34${tag}-slid`)
    const sA = { st: await W.dspState(s), rows: await W.rowColours(s), ud: await ud(s) }
    await W.undo(s, `c34${tag}-undo`)
    const sB = { where: await W.where(s), ud: await ud(s), note: await s.page.evaluate(() => (document.getElementById('toastEl')?.textContent || '').trim()) }
    await W.display(s); await W.shot(s, `c34${tag}-display-after-undo`)
    const sC = { st: await W.dspState(s), rows: await W.rowColours(s) }
    W.row(`C34-${tag}-undo-with-slide`, 'RECORD', { before: { open: sA.st.open, hue: sA.st.hue.v, save: sA.st.save, undo: sA.ud.undo.title, row149: sA.rows['149'].text }, afterUndo: sB, backOnDisplay: { open: sC.st.open, save: sC.st.save, row149: sC.rows['149'].text } })
    if (!sB.ud.redo.disabled) {
      await W.redo(s, `c34${tag}-redo`)
      const sD = { where: await W.where(s), ud: await ud(s) }
      await W.display(s)
      W.row(`C34-${tag}-redo`, 'RECORD', { sD, st: await W.dspState(s), rows: await W.rowColours(s) })
    }
  }
  await W.finish().catch(() => {})
}
