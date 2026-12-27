// n244 d-s6 v1 - walker D, his PC: the re-walks of my own script misses - D9 (A9) with real leave edits, D8 (F29) the
// double-clicked card Delete judged on Users and the bell, D2 (F9) with the window open on clear days, D6 (F32) the
// existing sheet and the day behind it, D12 (A39) guarded, PU (A1) the Save, D10 (F36) the Outgoing tags pictured.
import * as L from './d-lib.mjs'
import * as W from './d-lw.mjs'
import { run } from './d-run.mjs'
import { makePost } from './d-s3x.mjs'
const { say, sleep, TT, row } = L
const T = '2026-12-04', D20 = '2026-12-20', D21 = '2026-12-21'
say('d-s6 v1')
const st = async (s, pre = 'po') => W.sstr(await W.sheet(s, pre))
async function openEx(s, pid, day = D21) { if (await L.shown(s, 'postout-sheet')) await L.pressAt(s, TT('postout-cancel'), 400); await W.cellPress(s, pid, day); return L.shown(s, 'postout-sheet') }
async function leave(s, pid, iso) {
  await W.cellPress(s, pid, iso)
  const b = await s.page.evaluate(() => { const bs = [...document.querySelectorAll('[data-testid="bid-picker"] button')].filter(e => e.getBoundingClientRect().width > 1); const ol = bs.find(e => /^\s*OL\b/.test(e.textContent)); if (!ol) return bs.map(e => e.textContent.trim()).slice(0, 20).join('|'); ol.setAttribute('data-dw', 'leave'); return 'OL:' + ol.textContent.trim() })
  if (b.startsWith('OL:')) await L.pressAt(s, '[data-dw="leave"]', 900)
  if (await L.shown(s, 'bid-picker')) await L.pressAt(s, '[data-testid="bid-picker"] button.x', 400)
  return b
}
const cellT = (s, pid, iso) => s.page.evaluate(sel => { const e = document.querySelector(sel); return e ? e.textContent.trim() + (/pofin|gone/.test(e.className) ? '/PO' : '') : '?' }, TT(`cell-${pid}-${iso}`))
async function bellLines(s) { await L.pressAt(s, '#notifyBell', 800); const t = await s.page.evaluate(() => { const c = [...document.querySelectorAll('[role="dialog"], [class*="bell"], [class*="notif"]')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 150 && r.height > 60 }); const e = c.sort((a, b) => a.getBoundingClientRect().width * a.getBoundingClientRect().height - b.getBoundingClientRect().width * b.getBoundingClientRect().height).pop(); return e ? e.innerText.replace(/ /g, ' ').split('\n').map(x => x.trim()).filter(Boolean) : [] }); await s.page.keyboard.press('Escape'); await sleep(400); return t }

await run('d-s6', {
  async D9r(s) {
    await L.signIn(s, 'ad2'); await W.toLW(s)
    const piston = await L.pidOf(s, 'Piston')
    const l1 = await leave(s, piston, '2026-12-09')
    const P = await makePost(s, 'Warden', 'overseas', D20)
    const l2 = await leave(s, piston, '2026-12-10')
    const snap = async () => `Piston 9:${await cellT(s, piston, '2026-12-09')} 10:${await cellT(s, piston, '2026-12-10')} | Warden 20:${await cellT(s, P, D20)}`
    const btn = id => s.page.evaluate(id => { const b = document.getElementById(id); return b ? (b.disabled || b.getAttribute('aria-disabled') === 'true' ? 'grey' : 'on') + ' "' + (b.getAttribute('title') || '') + '"' : null }, id)
    const out = [`leaves ${l1} / ${l2}`, 'start ' + await snap() + ' undo ' + await btn('undoBtn')]
    for (const [id, n] of [['#undoBtn', 'Undo'], ['#undoBtn', 'Undo'], ['#undoBtn', 'Undo'], ['#redoBtn', 'Redo'], ['#redoBtn', 'Redo']]) { await L.pressAt(s, id, 900); out.push(`${n}: ${await snap()} note "${await L.noteNow(s)}" undo ${await btn('undoBtn')}`) }
    const p1 = await L.shot(s, 'D9-4-leaves-undone-redone-posting-untouched')
    row('D9 A9 (re-walk) leave, posting, leave; top-bar Undo x3, Redo x2: leaves go and come back, the posting never', out.slice(2).every(x => /Warden 20:[^ ]*\/PO/.test(x)) ? 'PASS' : 'FAIL', out.join(' ;; '), [p1])
  },
  async D8r(s) {
    await L.signIn(s, 'ad2'); await W.toLW(s)
    const b0 = await bellLines(s)
    const nomad = await L.pidOf(s, 'Nomad')
    await W.oneDay(s, nomad, T); await W.chip(s, 'po', 'delete', 1, 400); await L.pressAt(s, TT('po-confirm'), 600); const card = await st(s)
    const db = await L.boxOf(s, TT('po-delete-go')); const n0 = s.errs.length; await s.page.mouse.dblclick(db.x + db.w / 2, db.y + db.h / 2); await sleep(900)
    const b1 = await bellLines(s); const newB = b1.filter((x, i) => !b0.includes(x)); const p1 = await L.shot(s, 'D8-5-bell-after-double-click-delete')
    await L.users(s); await L.typeFind(s, 'nomad'); const m = L.compact(await L.map(s)); const p2 = await L.shot(s, 'D8-6-users-search-nomad'); await L.clearFind(s); const head = await s.page.evaluate(() => document.getElementById('accPeopleHead')?.textContent.replace(/\s+/g, ' ').trim())
    const nDel = b1.filter(x => /Posted out · deleted/.test(x)).length - b0.filter(x => /Posted out · deleted/.test(x)).length
    row('D8 F29 (re-walk) a double click on the card\'s Delete, PO FROM today: deleted once, one bell line, no error', nDel === 1 && s.errs.length === n0 && /NOMATCH|Nobody/.test(m) ? 'PASS' : 'FAIL', `card ${card}; new bell lines ${JSON.stringify(newB)}; "Posted out · deleted" lines added ${nDel}; Users search nomad -> ${m}; People heading ${head}; new errors ${s.errs.length - n0}`, [p1, p2])
  },
  async F9F32(s) {
    await L.signIn(s, 'ad2'); await W.toLW(s)
    const havoc = await L.pidOf(s, 'Havoc'), ratchet = await L.pidOf(s, 'Ratchet')
    await W.dragDays(s, havoc, '2026-12-07', '2026-12-09', 10); await W.dragPostOut(s); await W.chip(s, 'sel-po', 'sans', 1, 500); const a = await st(s, 'sel-po')
    // Ratchet's days far right of the open window
    const sb = await W.sheetBox(s, 'select-sheet')
    const cl = await s.page.evaluate(([pid, sb]) => { for (const d of ['2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31', '2026-12-24', '2026-12-25']) { const e = document.querySelector(`[data-testid="cell-${pid}-${d}"]`); if (!e) continue; const r = e.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2; const t = document.elementFromPoint(x, y); if ((t === e || e.contains(t)) && !(x > sb.x && x < sb.x + sb.w && y > sb.y && y < sb.y + sb.h)) return { d, x, y } } return null }, [ratchet, sb])
    let res = 'no Ratchet day in sight beside the window'
    if (cl) {
      await s.page.mouse.move(cl.x, cl.y); await s.page.mouse.down(); await s.page.mouse.move(cl.x + 28, cl.y, { steps: 6 }); await sleep(60); await s.page.mouse.up(); await sleep(800)
      const w = await L.textOf(s, 'sel-who'); const inPo = await L.shown(s, 'sel-po-overseas')
      let b = null; if (!inPo) { const m = await W.dragPostOut(s); if (m && m.ok) b = await W.sheet(s, 'sel-po') } else b = await W.sheet(s, 'sel-po')
      res = `dragged Ratchet from ${cl.d}: window "${w}"; ${b ? W.sstr(b) : 'no Post out'}`
      const p = await L.shot(s, 'D2-15-ratchet-dragged-beside-open-window', await W.sheetBox(s, 'select-sheet'))
      row('D2 F9 (re-walk) SANS on Havoc, window left open, Ratchet\'s clear days dragged -> Post out', b && b.nLit === 1 && /overseas\*/.test(b.chips) && !/sans/.test(b.chips) ? 'PASS' : 'FAIL', `Havoc ${a}; ${res}`, [p])
    } else row('D2 F9 (re-walk) window left open', 'NOT WALKED', res)
    if (await L.shown(s, 'select-sheet')) await L.pressAt(s, TT('sel-cancel'), 400)
    // F32: Blade's existing sheet, Delete armed; Cobra's posted-out day pressed behind
    const blade = await makePost(s, 'Blade', 'overseas', D20), cobra = await makePost(s, 'Cobra', 'sans', D20)
    await openEx(s, blade); await W.chip(s, 'postout', 'delete', 1, 600); const armed = await st(s, 'postout')
    const pb = await W.sheetBox(s, 'postout-sheet')
    const cc = await s.page.evaluate(([pid, sb]) => { for (const e of document.querySelectorAll(`[data-testid^="cell-${pid}-2026-12-2"]`)) { const r = e.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2; if (x > sb.x - 4 && x < sb.x + sb.w + 4 && y > sb.y - 4 && y < sb.y + sb.h + 4) continue; if (y < 130) continue; return { id: e.dataset.testid, x, y, top: document.elementFromPoint(x, y)?.className } } return null }, [cobra, pb])
    let r2 = 'Cobra\'s days not in sight beside the sheet'
    if (cc) { await s.page.mouse.click(cc.x, cc.y); await sleep(900); const open = await L.shown(s, 'postout-sheet'); r2 = `pressed ${cc.id} (on ${cc.top}): sheet open ${open} ${open ? await st(s, 'postout') + ' who ' + await s.page.evaluate(() => document.querySelector('[data-testid="postout-sheet"] .who')?.textContent.trim()) : ''}` }
    const p2 = await L.shot(s, 'D6-6-f32-day-behind-pressed-with-delete-armed')
    const again = cc ? await openEx(s, cobra) : false; const cs = again ? await st(s, 'postout') : ''
    row('D6 F32 (L4) Blade\'s existing sheet with Delete armed; Cobra\'s posted-out day pressed behind', 'RECORD', `armed ${armed}; ${r2}; Cobra's sheet then ${cs}`, [p2])
  },
  async D12r(s) {
    await L.signIn(s, 'ad2'); await W.toLW(s)
    const res = []
    const anvil = await L.pidOf(s, 'Anvil')
    for (const how of ['escape', 'outside', 'pick']) {
      if (!(await L.shown(s, 'bid-picker'))) await W.oneDay(s, anvil, T)
      await L.pressAt(s, TT('po-date'), 600); const up = !!(await L.boxOf(s, '.dcal-card'))
      if (how === 'escape') { await s.page.keyboard.press('Escape'); await sleep(400) }
      else if (how === 'outside') { const b = await W.sheetBox(s, 'bid-picker'); if (b) await s.page.mouse.click(b.x + b.w - 30, b.y + b.h - 20); await sleep(400) }
      else { const d = await L.boxOf(s, '.dcal-card [data-iso="2026-12-18"]'); if (d) await L.pressAt(s, d, 500) }
      res.push(`one-day calendar ${how}: up ${up} -> calendar ${!!(await L.boxOf(s, '.dcal-card'))}, sheet ${await L.shown(s, 'bid-picker')} ${await L.shown(s, 'bid-picker') ? await st(s) : ''}`)
    }
    if (await L.shown(s, 'bid-picker')) await L.pressAt(s, '[data-testid="bid-picker"] button.x', 400)
    const p1 = await L.shot(s, 'D12-1-one-day-calendar-closed')
    const blade = await makePost(s, 'Blade', 'overseas', D20)
    for (const how of ['escape', 'outside']) {
      await openEx(s, blade); await L.pressAt(s, TT('postout-date'), 600); const up = !!(await L.boxOf(s, '.dcal-card'))
      if (how === 'escape') { await s.page.keyboard.press('Escape'); await sleep(400) } else { const b = await W.sheetBox(s, 'postout-sheet'); if (b) await s.page.mouse.click(b.x + b.w - 30, b.y + b.h - 20); await sleep(400) }
      res.push(`existing calendar ${how}: up ${up} -> calendar ${!!(await L.boxOf(s, '.dcal-card'))}, sheet ${await L.shown(s, 'postout-sheet')} ${await L.shown(s, 'postout-sheet') ? await st(s, 'postout') : ''}`)
    }
    if (await L.shown(s, 'postout-sheet')) await L.pressAt(s, TT('postout-cancel'), 400)
    await W.dragDays(s, await L.pidOf(s, 'Cobra'), '2026-12-07', '2026-12-08', 6); await W.dragPostOut(s)
    await L.pressAt(s, TT('sel-po-date'), 600); const up = !!(await L.boxOf(s, '.dcal-card')); await s.page.keyboard.press('Escape'); await sleep(400)
    res.push(`drag calendar Escape: up ${up} -> calendar ${!!(await L.boxOf(s, '.dcal-card'))}, window ${await L.shown(s, 'select-sheet')}`)
    await s.page.keyboard.press('Escape'); await sleep(400); res.push(`drag window a second Escape -> window ${await L.shown(s, 'select-sheet')}`)
    const p2 = await L.shot(s, 'D12-2-drag-after-escapes')
    if (await L.shown(s, 'select-sheet')) await L.pressAt(s, TT('sel-cancel'), 400)
    await openEx(s, blade); await W.chip(s, 'postout', 'delete', 1, 600); const armed = /ASK=/.test(await st(s, 'postout'))
    await L.users(s); const cardOnUsers = await L.shown(s, 'postout-delete-ask'); await W.toLW(s)
    res.push(`Delete card up ${armed}, then Admin -> Users: card on Users ${cardOnUsers}; back on the war: sheet ${await L.shown(s, 'postout-sheet')}, card ${await L.shown(s, 'postout-delete-ask')}`)
    await L.users(s)
    await L.pressAt(s, '#accFilter', 600); const fUp = !!(await L.boxOf(s, '#accFilterPanel')); await s.page.keyboard.press('Escape'); await sleep(400); const fEsc = !!(await L.boxOf(s, '#accFilterPanel'))
    if (fEsc) await L.pressAt(s, '#accFilter', 600)
    await L.pressAt(s, '#accFilter', 600); const fUp2 = !!(await L.boxOf(s, '#accFilterPanel')); await L.pressAt(s, '#accFind', 400); const fOut = !!(await L.boxOf(s, '#accFilterPanel'))
    if (fOut) await L.pressAt(s, '#accFilter', 600)
    res.push(`Users Filter: open ${fUp}, Escape -> open ${fEsc}; reopened ${fUp2}, a press on the search box -> open ${fOut}`)
    const sel = await L.rowSel(s, 'Blade')
    if (sel) { await L.bringAndPress(s, sel, 700); const o1 = await L.openRowInfo(s); await s.page.keyboard.press('Escape'); await sleep(400); const o2 = await L.openRowInfo(s); if (o2) await L.pressAt(s, '#accEdCancel', 500); const o3 = await L.openRowInfo(s); res.push(`Users row Blade: open ${!!o1}; Escape -> open ${!!o2}; Cancel -> open ${!!o3}`) }
    const rb = await s.page.evaluate(() => { const b = [...document.querySelectorAll('#page-admin button, #page-admin summary')].find(e => /What each role allows/i.test(e.textContent) && e.getBoundingClientRect().width > 1); if (!b) return null; b.setAttribute('data-dw', 'role'); return b.getAttribute('aria-expanded') })
    if (rb !== null) { await L.bringAndPress(s, '[data-dw="role"]', 600); const e1 = await s.page.evaluate(() => document.querySelector('[data-dw="role"]')?.getAttribute('aria-expanded')); await s.page.keyboard.press('Escape'); await sleep(300); const e2 = await s.page.evaluate(() => document.querySelector('[data-dw="role"]')?.getAttribute('aria-expanded')); await L.bringAndPress(s, '[data-dw="role"]', 600); const e3 = await s.page.evaluate(() => document.querySelector('[data-dw="role"]')?.getAttribute('aria-expanded')); res.push(`"What each role allows": opened ${e1}, Escape -> ${e2}, pressed again -> ${e3}`) }
    const p3 = await L.shot(s, 'D12-3-users-layers')
    row('D12 A39 every layer closed by its own ways; no stale Delete card after a page change', 'RECORD', res.join(' ;; '), [p1, p2, p3])
  },
  async A1(s) {
    await L.signIn(s, 'ad2')
    await L.users(s)
    const sel = await L.rowSel(s, 'Outlaw'); await L.bringAndPress(s, sel, 800)
    const pick = await s.page.evaluate(() => { const ed = [...document.querySelectorAll('#page-admin .acc-edit')].find(e => e.getBoundingClientRect().height > 1); const b = ed && [...ed.querySelectorAll('button[aria-pressed="false"]')].find(x => x.getBoundingClientRect().width > 1 && !x.disabled && /View/.test(x.textContent)); if (!b) return null; b.setAttribute('data-dw', 'pick'); return (b.closest('[aria-label]')?.getAttribute('aria-label') || '') + ':' + b.textContent.trim() })
    if (pick) await L.pressAt(s, '[data-dw="pick"]', 500)
    const p0 = await L.shot(s, 'PU-11-outlaw-view-149-picked')
    const h0 = await L.storeHash(s); await L.pressAt(s, '#accEdSave', 900); const h1 = await L.storeHash(s); const note = await L.noteNow(s)
    const rowT = await s.page.evaluate(() => [...document.querySelectorAll('#page-admin .acc-row[data-person]')].find(r => r.getBoundingClientRect().height > 1 && /^Outlaw/.test(r.textContent.trim()))?.textContent.replace(/\s+/g, ' ').trim())
    const p1 = await L.shot(s, 'PU-12-outlaw-saved')
    row('PU-D A1 an allowed access choice saved (Outlaw: View of 149)', h0 !== h1 && /149/.test(rowT || '') ? 'PASS' : 'RECORD', `picked ${pick}; saved ${h0 !== h1}; note "${note}"; row "${rowT}"`, [p0, p1])
    // the leave on Inputs
    await W.toLW(s); const piston = await L.pidOf(s, 'Piston'); const l = await leave(s, piston, '2026-12-09')
    await L.go(s, 'inputs'); await sleep(1500)
    const listBtn = await s.page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(e => /^List$/.test(e.textContent.trim()) && e.getBoundingClientRect().width > 1); if (!b) return false; b.setAttribute('data-dw', 'list'); return true })
    if (listBtn) await L.pressAt(s, '[data-dw="list"]', 1000)
    const found = await s.page.evaluate(() => [...document.querySelectorAll('body *')].filter(e => e.children.length === 0 && /Piston/.test(e.textContent) && e.getBoundingClientRect().width > 1).map(e => e.closest('tr, [class*="card"], li')?.textContent.replace(/\s+/g, ' ').trim().slice(0, 100)).slice(0, 4))
    const p2 = await L.shot(s, 'PU-13-inputs-piston-leave')
    row('PU-D A1 the leave placed on the Leave War shows on the Inputs list', found.some(x => /OL|leave/i.test(x || '')) ? 'PASS' : 'RECORD', `leave ${l}; Inputs ${JSON.stringify(found)}`, [p2])
  },
  async F36pic(s) {
    await L.signIn(s, 'ad2'); await W.toLW(s)
    await makePost(s, 'Blade', 'overseas', D20); await makePost(s, 'Comet', 'delete', D20)
    const cobra = await L.pidOf(s, 'Cobra'); await W.dragDays(s, cobra, '2026-12-07', '2026-12-08', 6); await W.dragPostOut(s); await W.chip(s, 'sel-po', 'sans', 1, 400); await W.pickDate(s, 'sel-po-date', D20); await L.pressAt(s, TT('sel-po-confirm'), 900)
    await L.users(s)
    // the jump "Outgoing" pressed where it stands (a jump, never scrolled first)
    await L.pressAt(s, '#page-admin .adm-jumps button.adm-jump[data-jump="outgoing"]', 0); await L.settle(s)
    const ob = await L.boxOf(s, '#accOutHead'); const p = await L.shot(s, 'D10-9-users-outgoing-tags', ob && { x: ob.x, y: ob.y - 10, w: 760, h: 330 })
    row('D10 F36 picture: Users\' Outgoing with the three postings\' tags', 'RECORD', `Outgoing heading at ${ob && Math.round(ob.y)}; map ${L.compact(await L.map(s)).slice(0, 400)}`, [p])
  }
})
