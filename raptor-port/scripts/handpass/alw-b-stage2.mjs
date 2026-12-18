/* [AL-LOOK] FULL walk, walker B — the second staging run, desktop Chromium, one fresh world:
   A (E7/A29) a late overseas-leave request filed by the member on the Inputs page for a published Tuesday, waiting →
     out in AL1 → older after an unrelated AL2 → a look back at AL1 (week and board);
   B (F2/A23, A22) Wednesday: the SXO desk emptied, its "+ ADD" box still takes a man (the mark goes, his own waiting
     number comes); a rear seat emptied and refilled, then the app's Undo brings the empty mark back;
   C (F8/A39) Wednesday: AL1 changes both ground rows, AL2 deletes the first (the board's ✕) — what moves up;
   D (F7) Wednesday: a take-off time emptied on a row with people, Publish pressed (refused), then a time typed back.
   ALW_URL ALW_OUT ALW_TAG ALW_SCR node scripts/handpass/alw-b-stage2.mjs */
import * as L from './alw-lib.mjs'
import { writeFileSync } from 'node:fs'
import path from 'node:path'
const SCR = process.env.ALW_SCR
const ONLY = (process.env.ALW_ONLY || 'A,B,C,D').split(',')
L.log('alw-b-stage2 v1', L.URL_, ONLY.join(','))
const { b, ctx, p } = await L.world('D')
await L.signIn(p)
const out = {}
const dump = () => writeFileSync(path.join(SCR, 'b-stage2.json'), JSON.stringify(out, null, 1))
const mk = (root, re) => p.evaluate(([root, re]) => {
  const R = document.querySelector(root); if (!R) return 'no root'
  const rx = new RegExp(re)
  return [...R.querySelectorAll('[data-alc],[data-aln],.algone,.stgone')].filter(e => e.getBoundingClientRect().width > 0 && rx.test((e.innerText || e.value || '') + ' ' + (e.getAttribute('data-txt') || e.getAttribute('data-slot') || e.getAttribute('data-bfld') || '') + ' ' + e.className)).map(e => { const c = getComputedStyle(e), a = getComputedStyle(e, '::after'); const r = e.getBoundingClientRect(); return { cls: e.tagName + '.' + e.className, key: e.getAttribute('data-txt') || e.getAttribute('data-slot') || e.getAttribute('data-bfld') || '', st: e.hasAttribute('data-aln') ? 'wait' + e.getAttribute('data-aln') : e.hasAttribute('data-alo') ? 'old' + e.getAttribute('data-alc') : 'new' + e.getAttribute('data-alc'), text: (e.value != null && /INPUT|TEXTAREA/.test(e.tagName) ? e.value : e.innerText).replace(/\s+/g, ' ').trim().slice(0, 40), color: c.color, deco: c.textDecorationLine + ' ' + c.textDecorationStyle, border: c.borderTopStyle + ' ' + c.borderTopColor, outline: c.outlineStyle + ' ' + c.outlineColor, bg: c.backgroundColor, after: a.content !== 'none' ? a.content + ' ' + a.width + 'x' + a.height + ' bg' + a.backgroundColor + ' bd' + a.borderTopStyle + ' bb' + a.borderBottomStyle : '', box: [r.x, r.y, r.width, r.height].map(Math.round) } })
}, [root, re])
async function boardOpen(di) { await L.weekDay(p, di); await L.openBoard(p, di) }
async function lookAt(di, alName, where) {
  const root = where === 'board' ? '#schedBoard' : '#eWeek'
  await p.locator(`${root} [data-planmenu="${di}"]`).filter({ visible: true }).first().click(); await L.wait(p, 500)
  const r = p.locator('.wavemenu [data-planpv]').filter({ hasText: new RegExp(alName) }).filter({ visible: true }).first()
  if (!(await r.count())) return false
  await r.click(); await L.wait(p, 900); return true
}
async function backLive(di, where) { const root = where === 'board' ? '#schedBoard' : '#eWeek'; const bk = p.locator(`${root} [data-golive="${di}"]`).filter({ visible: true }).first(); if (await bk.count()) { await bk.click(); await L.wait(p, 600) } }

if (ONLY.includes('A')) {
  const DI = 1
  out.A = {}
  out.A.pub = await L.publishDay(p, DI)
  L.check('E7-0', out.A.pub.st.orig === true, 'Tuesday published (Original)', out.A.pub)
  await L.signOut(p); await L.signIn(p, 'us', 'us')
  await L.go(p, 'inputs')
  await p.click('[data-icday="2026-07-14"]'); await L.wait(p, 800)
  await p.click('#icPopAdd'); await L.wait(p, 800)
  await p.selectOption('#inpEditType', 'OL'); await L.wait(p, 200)
  await p.fill('#inpEditRmk', 'UK TRIP'); await L.wait(p, 200)
  out.A.memberForm = await L.pic(p, 'E7-D-member-files-OL')
  await p.click('#inpEditSave'); await L.wait(p, 900)
  /* the app asks for the leave app's approval document: "No document" files it without one */
  const nod = p.getByRole('button', { name: /^No document$/ }).filter({ visible: true }).first()
  if (await nod.count()) { await nod.click(); await L.wait(p, 900) }
  out.A.memberNote = await L.note(p)
  out.A.memberAfter = await L.pic(p, 'E7-D-member-filed')
  await L.signOut(p); await L.signIn(p)
  await L.weekDay(p, DI)
  out.A.st0 = await L.dayState(p, DI)
  const reqRe = 'OL|UK TRIP|Ranger|inp'
  /* frame the marked request word "OL" itself (its row, 200px wide round it) and read its line's colour */
  const olPic = async (root, name) => {
    const r = await p.evaluate(root => { const R = document.querySelector(root); if (!R) return null; const e = [...R.querySelectorAll('[data-alc],[data-aln]')].find(x => x.getBoundingClientRect().width > 0 && /^OL$/.test((x.innerText || '').trim())); if (!e) return null; e.scrollIntoView({ block: 'center' }); const b = e.getBoundingClientRect(), c = getComputedStyle(e); return { b: [b.x, b.y, b.width, b.height], deco: c.textDecorationLine + ' ' + c.textDecorationStyle + ' ' + c.textDecorationColor, color: c.color } }, root)
    if (!r) return 'no marked OL in ' + root
    const [x, y, w, h] = r.b; const f = `${L.TAG}-E7-D-${name}.png`
    await p.screenshot({ path: path.join(L.OUT, f), clip: { x: Math.max(0, x - 40), y: Math.max(0, y - 30), width: Math.min(420, p.viewportSize().width - Math.max(0, x - 40)), height: h + 60 } })
    return f + ' :: words ' + r.color + ' line ' + r.deco
  }
  const read = async tag => {
    await L.weekDay(p, DI)
    out.A[tag + '-edit'] = await mk(L.daySel(DI), reqRe); out.A[tag + '-editKey'] = await L.keyLine(p, L.daySel(DI))
    out.A[tag + '-editPic'] = await olPic(L.daySel(DI), `${tag}-edit-OL`)
    await boardOpen(DI)
    out.A[tag + '-board'] = await mk('#schedBoard', reqRe); out.A[tag + '-boardKey'] = await L.keyLine(p, '#schedBoard')
    const pill = p.locator('#schedBoard [data-inpedit]').filter({ hasText: /OL/ }).filter({ visible: true }).first()
    if (await pill.count()) { await pill.scrollIntoViewIfNeeded(); const bb = await pill.boundingBox(); const f = `${L.TAG}-E7-D-${tag}-board-pill.png`; await p.screenshot({ path: path.join(L.OUT, f), clip: { x: Math.max(0, bb.x - 80), y: Math.max(0, bb.y - 40), width: 360, height: bb.height + 80 } }); out.A[tag + '-boardPic'] = f; out.A[tag + '-pillStyle'] = await pill.evaluate(e => { const c = getComputedStyle(e); return { color: c.color, bg: c.backgroundColor, deco: c.textDecorationLine + ' ' + c.textDecorationStyle + ' ' + c.textDecorationColor, border: c.borderTopStyle + ' ' + c.borderTopColor, outline: c.outlineStyle, text: e.innerText.replace(/\s+/g, ' '), alc: e.getAttribute('data-alc'), aln: e.getAttribute('data-aln'), alo: e.getAttribute('data-alo'), inner: [...e.querySelectorAll('*')].filter(x => x.getBoundingClientRect().width > 0).map(x => { const cc = getComputedStyle(x); return x.tagName + '.' + x.className + ' "' + x.innerText.trim().slice(0, 12) + '" ' + cc.color + ' ' + cc.textDecorationLine + ' ' + cc.textDecorationStyle + ' ' + cc.textDecorationColor }) } }) }
    else out.A[tag + '-boardPic'] = 'no OL pill on the board'
    await L.closeBoard(p)
    await L.go(p, 'viewsched'); await L.weekDay(p, DI, 'viewsched')
    const vsel = `#vWeek select[data-vwork="${DI}"]`
    if (await p.locator(vsel).count()) { await p.selectOption(vsel, 'working'); await L.wait(p, 600) }
    out.A[tag + '-viewW'] = await mk(L.daySel(DI, 'v'), reqRe)
    out.A[tag + '-viewWPic'] = await olPic(L.daySel(DI, 'v'), `${tag}-view-working-OL`)
    if (await p.locator(vsel).count()) { await p.selectOption(vsel, 'issued'); await L.wait(p, 600); out.A[tag + '-viewI'] = await mk(L.daySel(DI, 'v'), reqRe) }
    await L.go(p, 'editsched')
    L.log('E7', tag, JSON.stringify({ edit: out.A[tag + '-edit'], board: out.A[tag + '-board'], key: out.A[tag + '-editKey'] && out.A[tag + '-editKey'].text, viewW: out.A[tag + '-viewW'], viewI: out.A[tag + '-viewI'] }).slice(0, 2500))
  }
  await read('wait')
  if (!(out.A['wait-editKey'] && /waiting/i.test(out.A['wait-editKey'].text))) { L.log('E7: nothing waiting after the member filed — stopping part A'); dump() } else {
  out.A.al1 = await L.publishAL(p, DI); L.log('E7 AL1', JSON.stringify(out.A.al1))
  await read('al1')
  await L.weekDay(p, DI)
  const t2 = await p.evaluate(di => { const e = [...document.querySelectorAll(`#eWeek section.day[data-day="${di}"] [data-txt^="dr:${di}."][data-txt$=".str"]`)][0]; return e ? e.getAttribute('data-txt') + '=' + e.innerText : null }, DI)
  L.log('AL2 change on', t2)
  if (t2) await L.typeKey(p, t2.split('=')[0], t2.split('=')[1].startsWith('09') ? '1000' : '0905', { root: L.daySel(DI) })
  out.A.al2 = await L.publishAL(p, DI); L.log('E7 AL2', JSON.stringify(out.A.al2))
  await read('al2')
  /* look back at AL1: week, then board */
  await L.weekDay(p, DI)
  if (await lookAt(DI, 'AL1', 'week')) { out.A.look1Edit = await mk(L.daySel(DI), reqRe); out.A.look1EditPic = await olPic(L.daySel(DI), 'look1-edit-OL'); await backLive(DI, 'week') }
  await boardOpen(DI)
  if (await lookAt(DI, 'AL1', 'board')) { out.A.look1Board = await mk('#schedBoard', reqRe); const pill = p.locator('#schedBoard *').filter({ hasText: /^OL$/ }).filter({ visible: true }).first(); if (await pill.count()) { await pill.scrollIntoViewIfNeeded(); const bb = await pill.boundingBox(); const f = `${L.TAG}-E7-D-look1-board-pill.png`; await p.screenshot({ path: path.join(L.OUT, f), clip: { x: Math.max(0, bb.x - 80), y: Math.max(0, bb.y - 40), width: 360, height: bb.height + 80 } }); out.A.look1BoardPic = f } await backLive(DI, 'board') }
  await L.closeBoard(p)
  } 
  L.log('E7 look1', JSON.stringify({ e: out.A.look1Edit, b: out.A.look1Board }).slice(0, 1500))
  dump()
}

if (ONLY.some(x => 'BCD'.includes(x))) {
  const DI = 2, DAY = L.daySel(DI)
  out.W = await L.publishDay(p, DI)
  L.check('W-0', out.W.st.orig === true, 'Wednesday published (Original)', out.W)
  await L.weekDay(p, DI)
  const seats = () => p.evaluate(di => { const o = {}; for (const e of document.querySelectorAll(`#eWeek section.day[data-day="${di}"] .seat[data-slot]`)) { const q = e.querySelector('[data-person]'); o[e.getAttribute('data-slot')] = q ? q.getAttribute('data-person') : '' } return o }, DI)
  if (ONLY.includes('B')) {
    out.B = {}
    out.B.off = await L.takeOff(p, 'd:2.0.1'); await L.wait(p, 300)
    const addz = `${DAY} .addz.algone`
    out.B.restStyle = await p.evaluate(s => { const e = document.querySelector(s); if (!e) return null; const c = getComputedStyle(e), a = getComputedStyle(e, '::after'); return { opacity: c.opacity, color: c.color, border: c.borderTopStyle + ' ' + c.borderTopColor, after: a.content + ' op' + a.opacity + ' vis' + a.visibility + ' ' + a.width + 'x' + a.height, text: e.innerText } }, addz)
    out.B.restPic = await L.pic(p, 'F2-D-desk-emptied-rest', addz, 50)
    await p.mouse.move(5, 5); await L.wait(p, 200)
    const z = p.locator(`${DAY} [data-fill="d:2.0.1.+"]`).first() /* the mark itself takes no pointer: its box, the desk's + ADD strip */
    if (await z.count()) {
      await z.hover(); await L.wait(p, 300); out.B.hoverPic = await L.pic(p, 'F2-D-desk-emptied-hover', addz, 50)
      out.B.hoverStyle = await p.evaluate(s => { const e = document.querySelector(s); const c = getComputedStyle(e), a = getComputedStyle(e, '::after'); return { opacity: c.opacity, color: c.color, after: a.content + ' ' + a.backgroundColor + ' ' + a.borderTopStyle } }, addz)
      /* the press lands on the box itself, not on the mark: what is under the box's middle */
      const bb = await z.boundingBox()
      out.B.hitMid = await p.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return e ? e.tagName + '.' + e.className + ' fill=' + (e.getAttribute('data-fill') || (e.closest('[data-fill]') || { getAttribute: () => '' }).getAttribute('data-fill')) : null }, [bb.x + bb.width / 2, bb.y + bb.height / 2])
      out.B.hitCorner = await p.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return e ? e.tagName + '.' + e.className + ' fill=' + ((e.closest('[data-fill]') || { getAttribute: () => '' }).getAttribute('data-fill')) : null }, [bb.x + bb.width - 2, bb.y + 2])
      const s0 = await seats()
      await z.click(); await L.wait(p, 300)
      const pr = p.locator('#eRoster .rpuck[data-person="slash"]').filter({ visible: true }).first()
      if (await pr.count()) { await pr.click(); await L.wait(p, 600) }
      const s1 = await seats()
      out.B.refill = Object.keys(s1).filter(k => s1[k] !== s0[k]).map(k => `${k}:${s0[k] || '-'}→${s1[k] || '-'}`).join(' ') || 'nothing changed'
      out.B.afterRefill = await mk(DAY, 'd:2\\.0\\.1|addz|algone')
      out.B.refillPic = await L.pic(p, 'F2-D-desk-refilled', `${DAY} .seat[data-slot="d:2.0.1"]`, 60)
      out.B.pend1 = (await L.dayState(p, DI)).pend
      await p.click('#undoBtn'); await L.wait(p, 700)
      out.B.afterUndo = await mk(DAY, 'd:2\\.0\\.1|addz|algone')
      out.B.undoPic = await L.pic(p, 'F2-D-desk-after-undo', addz, 50)
      out.B.pend2 = (await L.dayState(p, DI)).pend
    }
    /* A22: a rear seat emptied, refilled with another man, then Undo */
    out.B.rearOff = await L.takeOff(p, '2.1.1.0.w')
    out.B.rearEmpty = await mk(DAY, '2\\.1\\.1\\.0\\.w')
    out.B.rearEmptyPic = await L.pic(p, 'A22-D-rear-emptied', `${DAY} .seat[data-slot="2.1.1.0.w"]`, 50)
    out.B.rearPut = await L.put(p, `${DAY} .seat[data-slot="2.1.1.0.w"]`, ['snap', 'beams'])
    out.B.rearFilled = await mk(DAY, '2\\.1\\.1\\.0\\.w|algone')
    out.B.rearFilledPic = await L.pic(p, 'A22-D-rear-refilled', `${DAY} .seat[data-slot="2.1.1.0.w"]`, 50)
    await p.click('#undoBtn'); await L.wait(p, 700)
    out.B.rearUndo = await mk(DAY, '2\\.1\\.1\\.0\\.w|algone')
    out.B.rearUndoPic = await L.pic(p, 'A22-D-rear-after-undo', `${DAY} .seat[data-slot="2.1.1.0.w"]`, 50)
    L.log('B', JSON.stringify(out.B).slice(0, 4000))
    dump()
  }
  if (ONLY.includes('C')) {
    out.C = {}
    await L.weekDay(p, DI)
    out.C.t1 = await p.evaluate(() => 1)
    await L.typeKey(p, 'gr:2.0.str', '1410', { root: DAY })
    await L.typeKey(p, 'gr:2.1.end', '1505', { root: DAY })
    out.C.al1 = await L.publishAL(p, DI)
    out.C.before = await mk(DAY, '^|gr:')
    await boardOpen(DI)
    const del = p.locator('#schedBoard [data-grdel="2.0"]').filter({ visible: true }).first()
    out.C.delCount = await del.count()
    if (out.C.delCount) { await del.scrollIntoViewIfNeeded(); await del.click(); await L.wait(p, 700); const ok = p.getByRole('button', { name: /^(Delete|Remove|Yes|Confirm)/ }).filter({ visible: true }).first(); if (await ok.count()) { await ok.click(); await L.wait(p, 700) } }
    await L.closeBoard(p)
    await L.weekDay(p, DI)
    out.C.gr = await p.evaluate(di => [...document.querySelectorAll(`#eWeek section.day[data-day="${di}"] [data-txt^="gr:${di}."]`)].map(e => e.getAttribute('data-txt') + '=' + e.innerText.trim()), DI)
    out.C.waitAfterDel = await mk(DAY, 'gr:|algone')
    out.C.st = await L.dayState(p, DI)
    out.C.al2 = await L.publishAL(p, DI)
    await L.weekDay(p, DI)
    out.C.afterAl2 = await mk(DAY, 'gr:|algone')
    out.C.key = await L.keyLine(p, DAY)
    out.C.pic = await L.pic(p, 'F8-D-ground-after-AL2', `${DAY} [data-txt="gr:2.0.prog"]`, 70)
    out.C.keyPic = await L.pic(p, 'F8-D-key-after-AL2', `${DAY} .alkey`, 30)
    await boardOpen(DI)
    out.C.boardAfterAl2 = await mk('#schedBoard', 'gr:|algone')
    out.C.boardPic = await L.pic(p, 'F8-D-board-ground-after-AL2', '#schedBoard [data-bfld="gr:2.0.prog"]', 70)
    await L.closeBoard(p)
    L.log('C', JSON.stringify(out.C).slice(0, 4000))
    dump()
  }
  if (ONLY.includes('D')) {
    out.D = {}
    await L.weekDay(p, DI)
    await L.typeKey(p, 'ff:2.1.0.to', '', { root: DAY })
    const rd = async () => p.evaluate(s => { const e = document.querySelector(s); if (!e) return null; const c = getComputedStyle(e); return { text: e.innerText, cls: e.className, outline: c.outlineStyle + ' ' + c.outlineWidth + ' ' + c.outlineColor, boxShadow: c.boxShadow.slice(0, 60), border: c.borderTopStyle + ' ' + c.borderTopColor, deco: c.textDecorationLine + ' ' + c.textDecorationStyle + ' ' + c.textDecorationColor, before: getComputedStyle(e, '::before').content, aln: e.getAttribute('data-aln') } }, `${DAY} [data-txt="ff:2.1.0.to"]`)
    out.D.draft = await rd(); out.D.draftPic = await L.pic(p, 'F7-D-to-emptied', `${DAY} [data-txt="ff:2.1.0.to"]`, 40)
    /* a publish with a missing time: the sign-off boxes may refuse (disabled) — read what the day head says */
    out.D.signState = await p.evaluate(di => [...document.querySelectorAll(`#eWeek select[data-signday="${di}"]`)].map(s => s.getAttribute('data-sign') + ':' + (s.disabled ? 'disabled' : 'on') + ':' + (s.title || '')), DI)
    out.D.headText = await p.evaluate(s => { const e = document.querySelector(s); return e ? e.innerText.replace(/\s+/g, ' ').slice(0, 300) : null }, `${DAY} [data-signbar]`)
    out.D.headPic = await L.pic(p, 'F7-D-dayhead-refusing', `${DAY} [data-signbar]`, 30)
    if (out.D.signState.some(s => s.includes(':on:'))) out.D.press = await L.publishAL(p, DI).catch(e => 'REFUSED ' + e.message.split('\n')[0])
    else out.D.press = 'the sign-off boxes are disabled: nothing to press'
    await L.weekDay(p, DI)
    out.D.refused = await rd(); out.D.refusedPic = await L.pic(p, 'F7-D-to-after-refused-publish', `${DAY} [data-txt="ff:2.1.0.to"]`, 40)
    await L.go(p, 'viewsched'); await L.weekDay(p, DI, 'viewsched')
    const vsel = `#vWeek select[data-vwork="${DI}"]`
    if (await p.locator(vsel).count()) { await p.selectOption(vsel, 'working'); await L.wait(p, 600) }
    out.D.view = await p.evaluate(s => { const e = document.querySelector(s); const all = e ? [...e.querySelectorAll('.tox')].map(x => { const c = getComputedStyle(x); return x.innerText + '|' + c.outlineStyle + '|' + c.textDecorationLine + ' ' + c.textDecorationStyle + '|' + x.getAttribute('data-aln') }) : null; return all }, L.daySel(DI, 'v'))
    out.D.viewPic = await L.pic(p, 'F7-D-view-working-to', `${L.daySel(DI, 'v')} .tox[data-aln]`, 60)
    await L.go(p, 'editsched'); await L.weekDay(p, DI)
    await L.typeKey(p, 'ff:2.1.0.to', '1302', { root: DAY })
    out.D.retyped = await rd(); out.D.retypedPic = await L.pic(p, 'F7-D-to-retyped', `${DAY} [data-txt="ff:2.1.0.to"]`, 40)
    L.log('D', JSON.stringify(out.D).slice(0, 3000))
    dump()
  }
}
out.errs = p.errs
dump()
L.log('errors', JSON.stringify(p.errs))
await b.close()
