// e-u32 v1 (walker E, chat 226, 1 Dec 26) - U32: keyboard, controls inside controls, refusals (desktop 125%).
// World both.json (Nova, Blaze waiting on 149; Merlin archived). Kestrel; Hunter for the greyed rights.
// node scripts/handpass/n226/e/e-u32.mjs (from raptor-port/)
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { world, signIn, signOut, users, pick, tap, sleep, say, FACT, openRow, rowSel, foldSel, foldUnit, noteNow, close, closeAll, TMP, PID, row, dump, order, picEl, pic, shot, retype, pidOf, focusNow, isoPlus } from './e-lib.mjs'
say('e-u32 v1')
const w = await world({ state: JSON.parse(readFileSync(resolve(TMP, 'both.json'), 'utf8')) })
const p = w.page
const J = JSON.stringify
const act = () => p.evaluate(() => { const a = document.activeElement; if (!a || a === document.body) return 'BODY'; return a.id || (a.dataset?.line ? 'line:' + a.closest('[aria-label^="Access to "]')?.getAttribute('aria-label').replace('Access to ', '') + ':' + a.dataset.line : '') || (a.tagName + ':' + (a.textContent || '').trim().slice(0, 24)) })
/* Tab from a start element until a stop id (or n presses); the ids reached, in order */
async function tabWalk(startSel, stopId, n = 40) {
  await p.locator(startSel).first().focus(); const seen = [await act()]
  for (let i = 0; i < n; i++) { await p.keyboard.press('Tab'); await sleep(60); const a = await act(); seen.push(a); if (a === stopId) break }
  return seen
}
const has = (seq, ids) => ids.every(id => seq.includes(id))
const vals = sels => p.evaluate(s => Object.fromEntries(s.map(x => { const e = document.querySelector(x); return [x, e ? (e.value ?? e.textContent.trim()) : null] })), sels)
const calOpen = () => p.evaluate(() => { const l = document.querySelector('.dcal-layer'); return !!l && l.getBoundingClientRect().width > 1 })
/* open a date box's calendar and close it three ways: a date picked, the veil pressed, Escape; the form's values each time */
async function calThree(boxSel, keepSels, tag, pickIso) {
  const out = []
  const before = await vals(keepSels)
  await p.locator(boxSel).click(); await sleep(500); const o1 = await calOpen()
  const s = await shot(w, tag + '-calendar-open', await (async () => { const b = await p.locator('.dcal').boundingBox(); const f = await p.locator(boxSel).boundingBox(); return b && f ? { x: Math.min(b.x, f.x) - 300, y: Math.min(b.y, f.y) - 120, w: 760, h: Math.max(b.y + b.height, f.y + f.height) - Math.min(b.y, f.y) + 160 } : null })())
  const d = p.locator(`.dcal button[data-iso="${pickIso}"]`).first(); await d.click(); await sleep(500)
  out.push({ way: 'date picked', opened: o1, closed: !(await calOpen()), box: (await p.locator(boxSel).textContent()).trim(), same: J(await vals(keepSels)) === J(before), focus: await act() })
  await p.locator(boxSel).click(); await sleep(500); const o2 = await calOpen()
  const lb = await p.locator('.dcal').boundingBox(); await p.mouse.click(Math.max(10, lb.x - 120), lb.y + 20); await sleep(500)
  out.push({ way: 'veil pressed', opened: o2, closed: !(await calOpen()), same: J(await vals(keepSels)) === J(before), focus: await act() })
  await p.locator(boxSel).click(); await sleep(500); const o3 = await calOpen()
  await p.keyboard.press('Escape'); await sleep(500)
  out.push({ way: 'Escape', opened: o3, closed: !(await calOpen()), same: J(await vals(keepSels)) === J(before), focus: await act(), formStill: await p.locator(boxSel).isVisible() })
  return { out, pic: s }
}
try {
  await signIn(w, 'ad9'); await users(w)
  const giveBtn = name => p.locator('#admWaiting .acc-row.req').filter({ hasText: name }).locator('[data-approve]')
  // A. keyboard: every box reached by Tab
  await tap(w, '#accAddOpen', 600); await p.fill('#accAddName', 'walkkb@mail'); await sleep(200)
  const kAdd = await tabWalk('#accFind', 'accAddCancel')
  const okAdd = has(kAdd, ['accFind', 'accFilter', 'accAddCs', 'accAddIni', 'accAddSeat', 'accAddCat', 'accAddName', 'accAddPostIn', 'accAddRole', 'accAdd', 'accAddCancel'])
  await p.fill('#accAddName', ''); await tap(w, '#accAddCancel', 400)
  await tap(w, giveBtn('nova@mail'), 700)
  const kGiveNew = await tabWalk('#page-admin .acc-mode button:nth-child(1)', 'apvCancel')
  await tap(w, p.locator('#page-admin .acc-mode button').filter({ hasText: /On the roster/ }).first(), 400)
  const kGiveRoster = await tabWalk('#page-admin .acc-mode button:nth-child(1)', 'apvCancel')
  await tap(w, '#apvCancel', 400)
  await tap(w, rowSel(PID.us9), 700); const kWhole = await tabWalk(rowSel(PID.us9), 'accEdCancel'); await tap(w, '#accEdCancel', 400)
  const u142 = await foldUnit(w, 142); await tap(w, foldSel(u142), 500)
  await tap(w, rowSel(PID.us, u142), 700); const kShort = await tabWalk(rowSel(PID.us, u142), 'accEdCancel'); await tap(w, '#accEdCancel', 400); await tap(w, foldSel(u142), 400)
  await tap(w, '#accArchToggle', 500); await tap(w, '#accArchList .acc-row[data-person="mer9"] .acc-tap', 700)
  const kArch = await tabWalk('#accArchList .acc-row[data-person="mer9"] .acc-tap', 'accArCancel'); await tap(w, '#accArCancel', 400); await tap(w, '#accArchToggle', 400)
  const okGive = has(kGiveNew, ['apvCs', 'apvIni', 'apvSeat', 'apvCat', 'apvPostIn', 'apvRole', 'apvGo', 'apvCancel']) && has(kGiveRoster, ['apvPid', 'apvRole', 'apvGo', 'apvCancel'])
  const okWhole = has(kWhole, ['accEdName', 'accEdRole', 'accEdSave', 'accEdOnOff', 'accEdArchive', 'accEdDel', 'accEdCancel'])
  const okShort = has(kShort, ['line:149:none', 'line:149:view', 'accEdSave', 'accEdCancel'])
  const okArch = has(kArch, ['accArCs', 'accArPostIn', 'accArRestore', 'accArDel', 'accArCancel'])
  row('U32-A every box reached by keyboard (Add, Give access both modes, whole row, short row, archived restore)', okAdd && okGive && okWhole && okShort && okArch ? 'PASS' : 'FAIL', { add: kAdd, giveNew: kGiveNew, giveRoster: kGiveRoster, whole: kWhole, short: kShort, archived: kArch, note: 'the whole row\'s 142 and 150 lines are greyed for Kestrel (only their own admins may give them) so Tab passes them' }, [])
  // Hunter: the greyed (read-only) sign-in box of a 149 admin is still reached
  await signOut(w); await signIn(w, 'ad2'); await pick(w, 149); await users(w)
  await tap(w, rowSel(PID.ad9), 700); const kH = await tabWalk(rowSel(PID.ad9), 'accEdCancel')
  const roH = await p.evaluate(() => ({ readOnly: document.querySelector('#accEdName')?.readOnly, note: document.querySelector('#accEdNameNote')?.textContent.trim() }))
  await p.locator('#accEdName').focus(); const sH = await picEl(w, 'U32-A-hunter-greyed-signin-focused', `#page-admin .acc-row[data-person="${PID.ad9}"]`, 8)
  await tap(w, '#accEdCancel', 300)
  row('U32-A Hunter: the greyed sign-in box is still reached by Tab', kH.includes('accEdName') && roH.readOnly ? 'PASS' : 'FAIL', { tab: kH, ...roH }, sH)
  await signOut(w); await signIn(w, 'ad9'); await users(w)
  // B. a Post in calendar over Add, over Give access, over Archived - closed each way; the form intact
  const iso = isoPlus(2)
  await tap(w, '#accAddOpen', 600); await p.fill('#accAddCs', 'Walkcal'); await p.fill('#accAddIni', 'WC')
  const cAdd = await calThree('#accAddPostIn', ['#accAddCs', '#accAddIni', '#accAddSeat', '#accAddCat', '#accAddName'], 'U32-B-add', iso)
  await tap(w, '#accAddCancel', 400)
  await tap(w, giveBtn('nova@mail'), 700); await p.fill('#apvIni', 'NQ')
  const cGive = await calThree('#apvPostIn', ['#apvCs', '#apvIni', '#apvSeat', '#apvCat'], 'U32-B-give', iso)
  await tap(w, '#apvCancel', 400)
  await tap(w, '#accArchToggle', 500); await tap(w, '#accArchList .acc-row[data-person="mer9"] .acc-tap', 700); await p.fill('#accArCs', 'Merlinx')
  const cArch = await calThree('#accArPostIn', ['#accArCs'], 'U32-B-archived', iso)
  await tap(w, '#accArCancel', 400); await tap(w, '#accArchToggle', 400)
  const okB = [cAdd, cGive, cArch].every(c => c.out.every(x => x.opened && x.closed && x.same))
  row('U32-B a Post in calendar over Add, Give access and Archived: closed by a date, the veil and Escape; the form intact', okB ? 'PASS' : 'FAIL', { add: cAdd.out, give: cGive.out, archived: cArch.out }, [cAdd.pic, cGive.pic, cArch.pic])
  // C. Filter over an edited row: Escape closes Filter first, keys back to Filter; a second Escape closes the row unsaved
  await tap(w, rowSel(PID.us9), 700); await p.fill('#accEdName', 'walkf@mail')
  await tap(w, '#accFilter', 400)
  const fOpen = await p.locator('#accFilterPanel').isVisible()
  const sC1 = await shot(w, 'U32-C-filter-over-edited-row', await (async () => { const t = await p.locator('#accTop').boundingBox(); return { x: t.x - 10, y: t.y - 10, w: t.width + 20, h: 520 } })())
  await p.keyboard.press('Escape'); await sleep(400)
  const e1 = { filterOpen: await p.locator('#accFilterPanel').isVisible().catch(() => false), focus: await act(), rowOpen: (await openRow(w))?.pid ?? null, typed: await p.locator('#accEdName').inputValue().catch(() => null) }
  await p.keyboard.press('Escape'); await sleep(500)
  const e2 = { rowOpen: (await openRow(w))?.pid ?? null, focus: await act() }
  await tap(w, rowSel(PID.us9), 700); const e3 = await p.inputValue('#accEdName'); await tap(w, '#accEdCancel', 300)
  row('U32-C Filter over an edited row: Escape closes Filter first (keys to Filter), a second closes the row unsaved', fOpen && !e1.filterOpen && e1.focus === 'accFilter' && e1.rowOpen === PID.us9 && e1.typed === 'walkf@mail' && !e2.rowOpen && e3 === 'us9' ? 'PASS' : 'FAIL', { filterOpened: fOpen, firstEscape: e1, secondEscape: e2, reopened: e3 }, sC1)
  // D. a press outside Filter onto the page: Filter closes and the pressed control acts once
  await tap(w, '#accFilter', 400); await p.locator('#accAddOpen').click(); await sleep(600)
  const d1 = { filterOpen: await p.locator('#accFilterPanel').isVisible().catch(() => false), addOpen: await p.locator('#accAddBlock').isVisible().catch(() => false), focus: await act() }
  const sD = await pic(w, 'U32-D-outside-press-add', { maxH: 500 })
  await tap(w, '#accAddCancel', 400)
  await tap(w, '#accFilter', 400); await p.locator(rowSel('mer9').replace('acc-groups', 'acc-groups')).count()
  const condor = await pidOf(w, 'Condor'); await p.locator(rowSel(condor)).click(); await sleep(600)
  const d2 = { filterOpen: await p.locator('#accFilterPanel').isVisible().catch(() => false), rowOpen: (await openRow(w))?.pid ?? null, condor }
  const sD2 = await picEl(w, 'U32-D-outside-press-row', `#page-admin .acc-row[data-person="${condor}"]`, 8)
  if (d2.rowOpen) await tap(w, '#accEdCancel', 300)
  row('U32-D a press outside Filter: Filter closes, the pressed control acts once', !d1.filterOpen && d1.addOpen && !d2.filterOpen && d2.rowOpen === condor ? 'PASS' : 'FAIL', { onAdd: d1, onRow: d2 }, [sD, sD2])
  // E. refusals in the Add form, each then put right; nothing partial added
  const headNow = async () => (await order(w)).find(x => x.startsWith('H:People'))
  const h0 = await headNow()
  await tap(w, '#accAddOpen', 600)
  const fill = async () => { await p.fill('#accAddCs', 'Walkrf'); await p.fill('#accAddIni', 'RF'); await p.selectOption('#accAddSeat', await p.evaluate(() => [...document.querySelector('#accAddSeat').options].find(o => /^Pilot/.test(o.textContent.trim())).value)); await p.selectOption('#accAddCat', 'C'); await p.fill('#accAddName', 'walkrf@mail'); await sleep(250) }
  await fill()
  const keep = ['#accAddCs', '#accAddIni', '#accAddSeat', '#accAddCat', '#accAddName']
  const tries = []
  const attempt = async (label, sel, bad, good) => {
    if (sel === '#accAddSeat') await p.selectOption(sel, ''); else await p.fill(sel, bad)
    await sleep(250)
    const inline = await p.evaluate(() => { const e = document.querySelector('#accAddCsLong'); return e && e.getBoundingClientRect().width > 1 ? e.textContent.trim() : null })
    await p.locator('#accAdd').click(); await sleep(300)
    const note = await noteNow(w); const after = await vals(keep); const head = await headNow(); const formOpen = await p.locator('#accAddBlock').isVisible()
    const s = await pic(w, `U32-E-refused-${label}`, { maxH: 560 })
    /* away and back, then put right */
    await p.locator('#accWaitHead').click().catch(() => {}); await sleep(300); await p.locator(sel).focus(); await sleep(200)
    if (sel === '#accAddSeat') { await p.selectOption(sel, await p.evaluate(() => [...document.querySelector('#accAddSeat').options].find(o => /^Pilot/.test(o.textContent.trim())).value)); await p.selectOption('#accAddCat', 'C') } else { await p.fill(sel, ''); await p.keyboard.type(good, { delay: 20 }) }
    await sleep(300)
    const inlineAfter = await p.evaluate(() => { const e = document.querySelector('#accAddCsLong'); return e && e.getBoundingClientRect().width > 1 ? e.textContent.trim() : null })
    tries.push({ label, inline, note, head, formOpen, fieldsAfterRefusal: after, inlineAfterRetype: inlineAfter, pic: s })
  }
  await attempt('overlong-callsign', '#accAddCs', 'Walkverylongname', 'Walkrf')
  await attempt('callsign-used', '#accAddCs', 'Osprey', 'Walkrf')
  await attempt('signin-used', '#accAddName', 'us9', 'walkrf@mail')
  await attempt('missing-seat', '#accAddSeat', '', '')
  const ready = await vals(keep)
  await p.locator('#accAdd').click(); await sleep(400); const nOk = await noteNow(w); await sleep(300)
  const hEnd = await headNow(); const stale = await p.evaluate(() => [...document.querySelectorAll('#accAddBlock .od-err, #accAddCsLong')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.textContent.trim()))
  const sE = await pic(w, 'U32-E-put-right-added', { maxH: 700 })
  const okE = tries.every(t => t.note && t.head === h0 && t.formOpen) && nOk === 'Walkrf added — walkrf@mail can sign in now' && !stale.length && J(ready) === J({ '#accAddCs': 'Walkrf', '#accAddIni': 'RF', '#accAddSeat': ready['#accAddSeat'], '#accAddCat': 'C', '#accAddName': 'walkrf@mail' })
  row('U32-E refusals show, nothing partial added; put right, the add succeeds with no stale warning', okE ? 'PASS' : 'FAIL', { headBefore: h0, tries: tries.map(t => ({ ...t, pic: undefined })), readyToSend: ready, note: nOk, headAfter: hEnd, staleWarnings: stale }, [...tries.map(t => t.pic), sE])
  // F. the focus after Cancel and after Save (RECORD - the filed gap)
  if (await p.locator('#accAddCancel:visible').count()) await tap(w, '#accAddCancel', 400)
  await tap(w, rowSel(PID.us9), 700); await p.locator('#accEdCancel').click(); await sleep(500); const fc = await act()
  const sF1 = await picEl(w, 'U32-F-focus-after-cancel', `#page-admin .acc-row[data-person="${PID.us9}"]`, 10)
  await tap(w, rowSel(PID.us9), 700); await p.selectOption('#accEdRole', 'main'); await p.locator('#accEdSave').click(); await sleep(600); const fs = await act(); const ns = await noteNow(w)
  const sF2 = await picEl(w, 'U32-F-focus-after-save', `#page-admin .acc-row[data-person="${PID.us9}"]`, 10)
  row('U32-F the focus after Cancel and after Save (RECORD)', 'RECORD', { afterCancel: fc, afterSave: fs, saveNote: ns }, [sF1, sF2])
  // clean up
  const rf = await pidOf(w, 'Walkrf'); if (rf) { await tap(w, rowSel(rf), 700); await tap(w, '#accEdDel', 300); await tap(w, '#accEdDel', 600) }
  row('U32 clean-up', 'PASS', { note: await noteNow(w), head: await headNow() }, [])
  FACT('errs', w.errs)
  dump('u32.json')
} finally { await close(w); await closeAll() }
